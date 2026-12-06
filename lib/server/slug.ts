import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/utils";

/** Genera un slug libre en la tabla (agrega -2, -3… si ya existe). */
export async function uniqueSlugFor(
  supabase: SupabaseClient,
  table: "products" | "categories" | "brands",
  base: string,
  excludeId?: string
): Promise<string> {
  const root = slugify(base) || "item";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    let q = supabase.from(table).select("id").eq("slug", candidate);
    if (excludeId) q = q.neq("id", excludeId);
    const { data } = await q.maybeSingle();
    if (!data) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}
