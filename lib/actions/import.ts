"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { uniqueSlugFor } from "@/lib/server/slug";
import { normalizeText } from "@/lib/import/colors";

const itemSchema = z.object({
  key: z.string().max(200),
  name: z.string().trim().min(2).max(140),
  category: z.string().trim().min(1).max(80),
  price: z.number().int().min(1).max(2_000_000_000),
  compareAt: z.number().int().min(1).max(2_000_000_000).nullable(),
  description: z.string().max(4000).nullable(),
  brand: z.string().trim().max(60).nullable(),
  isNew: z.boolean(),
  isFeatured: z.boolean(),
  publish: z.boolean(),
  variants: z
    .array(
      z.object({
        size: z.string().trim().min(1).max(30),
        color_name: z.string().trim().min(1).max(40),
        color_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        stock: z.number().int().min(0).max(100000),
      })
    )
    .min(1)
    .max(80),
});

const batchSchema = z.object({
  mode: z.enum(["skip", "update"]),
  items: z.array(itemSchema).min(1).max(25),
});

export type ImportBatchInput = z.input<typeof batchSchema>;

export interface ImportItemResult {
  key: string;
  name: string;
  status: "created" | "updated" | "skipped" | "error";
  message?: string;
  id?: string;
}

export type ImportBatchResult = { ok: true; results: ImportItemResult[] } | { ok: false; error: string };

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

/**
 * Importa una tanda de prendas (máx. 25). El cliente envía la planilla en
 * tandas para mostrar progreso y evitar tiempos de espera largos.
 */
export async function importProductsBatch(input: ImportBatchInput): Promise<ImportBatchResult> {
  const parsed = batchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Los datos de la planilla no son válidos. Volvé a cargar el archivo." };

  let ctx;
  try {
    ctx = await requireAdmin();
  } catch (e) {
    return { ok: false, error: e instanceof AuthError ? e.message : "Tu sesión expiró. Volvé a ingresar." };
  }
  const { supabase } = ctx;
  const { mode, items } = parsed.data;

  // Categorías y marcas existentes (por nombre normalizado).
  const [{ data: cats }, { data: brandRows }] = await Promise.all([
    supabase.from("categories").select("id, name, slug"),
    supabase.from("brands").select("id, name"),
  ]);
  const catMap = new Map<string, string>();
  (cats ?? []).forEach((c) => {
    catMap.set(normalizeText(c.name as string), c.id as string);
    catMap.set(normalizeText(c.slug as string), c.id as string);
  });
  const brandMap = new Map<string, string>();
  (brandRows ?? []).forEach((b) => brandMap.set(normalizeText(b.name as string), b.id as string));

  const brandId = async (name: string | null): Promise<string | null> => {
    if (!name) return null;
    const k = normalizeText(name);
    if (brandMap.has(k)) return brandMap.get(k)!;
    const slug = await uniqueSlugFor(supabase, "brands", name);
    const { data, error } = await supabase.from("brands").insert({ name, slug }).select("id").single();
    if (error) throw error;
    brandMap.set(k, data.id as string);
    return data.id as string;
  };

  const results: ImportItemResult[] = [];

  for (const it of items) {
    try {
      const categoryId = catMap.get(normalizeText(it.category));
      if (!categoryId) {
        results.push({ key: it.key, name: it.name, status: "error", message: `La categoría «${it.category}» no existe.` });
        continue;
      }

      const { data: existing } = await supabase
        .from("products")
        .select("id")
        .ilike("name", escapeLike(it.name))
        .limit(1)
        .maybeSingle();

      if (existing && mode === "skip") {
        results.push({ key: it.key, name: it.name, status: "skipped", message: "Ya existía: se omitió.", id: existing.id as string });
        continue;
      }

      const bId = await brandId(it.brand);

      if (existing) {
        // Actualiza precio, categoría y stock; conserva fotos, descripción y variantes que no estén en la planilla.
        const productId = existing.id as string;
        const patch: Record<string, unknown> = {
          price_pyg: it.price,
          compare_at_price_pyg: it.compareAt,
          is_on_sale: Boolean(it.compareAt),
          category_id: categoryId,
        };
        if (it.description) patch.description = it.description;
        if (bId) patch.brand_id = bId;
        const { error: upErr } = await supabase.from("products").update(patch).eq("id", productId);
        if (upErr) throw upErr;

        const { data: current } = await supabase.from("product_variants").select("id, size, color_name").eq("product_id", productId);
        const byCombo = new Map((current ?? []).map((v) => [`${normalizeText(v.size as string)}|${normalizeText(v.color_name as string)}`, v.id as string]));
        const inserts: Record<string, unknown>[] = [];
        for (const v of it.variants) {
          const id = byCombo.get(`${normalizeText(v.size)}|${normalizeText(v.color_name)}`);
          if (id) {
            const { error } = await supabase.from("product_variants").update({ stock: v.stock, color_hex: v.color_hex.toUpperCase() }).eq("id", id);
            if (error) throw error;
          } else {
            inserts.push({ product_id: productId, size: v.size, color_name: v.color_name, color_hex: v.color_hex.toUpperCase(), stock: v.stock });
          }
        }
        if (inserts.length) {
          const { error } = await supabase.from("product_variants").insert(inserts);
          if (error) throw error;
        }
        results.push({ key: it.key, name: it.name, status: "updated", message: "Precio y stock actualizados.", id: productId });
        continue;
      }

      const slug = await uniqueSlugFor(supabase, "products", it.name);
      const { data: created, error: insErr } = await supabase
        .from("products")
        .insert({
          name: it.name,
          slug,
          description: it.description,
          price_pyg: it.price,
          compare_at_price_pyg: it.compareAt,
          category_id: categoryId,
          brand_id: bId,
          is_published: it.publish,
          is_featured: it.isFeatured,
          is_new: it.isNew,
          is_on_sale: Boolean(it.compareAt),
        })
        .select("id")
        .single();
      if (insErr) throw insErr;
      const productId = created.id as string;

      const { error: varErr } = await supabase.from("product_variants").insert(
        it.variants.map((v) => ({
          product_id: productId,
          size: v.size,
          color_name: v.color_name,
          color_hex: v.color_hex.toUpperCase(),
          stock: v.stock,
        }))
      );
      if (varErr) {
        // Sin variantes la prenda no sirve: se deshace la creación.
        await supabase.from("products").delete().eq("id", productId);
        throw varErr;
      }
      results.push({ key: it.key, name: it.name, status: "created", id: productId });
    } catch (e) {
      const msg = (e as { message?: string })?.message ?? "";
      results.push({
        key: it.key,
        name: it.name,
        status: "error",
        message: msg.includes("uq_variants_combo") ? "Hay tallas y colores repetidos." : msg ? `No se pudo guardar: ${msg}` : "No se pudo guardar.",
      });
    }
  }

  revalidatePath("/", "layout");
  return { ok: true, results };
}
