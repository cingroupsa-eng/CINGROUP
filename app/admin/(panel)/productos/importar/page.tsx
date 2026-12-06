import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAdminContext } from "@/lib/auth";
import { ProductImporter } from "@/components/admin/ProductImporter";

export const metadata: Metadata = { title: "Importar desde Excel" };

export default async function ImportPage() {
  const ctx = (await getAdminContext())!;
  const [{ data: cats }, { data: prods }] = await Promise.all([
    ctx.supabase.from("categories").select("name, slug").order("display_order"),
    ctx.supabase.from("products").select("name").limit(5000),
  ]);
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin/productos" aria-label="Volver a productos" className="grid size-11 place-items-center rounded-full bg-white ring-1 ring-maleja-pastel/40 hover:text-maleja">
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="font-serif text-3xl font-medium text-ink sm:text-4xl">Importar desde Excel</h1>
          <p className="text-sm text-ink-soft">Cargá muchas prendas de una sola vez. Las fotos se agregan después.</p>
        </div>
      </div>
      <ProductImporter
        categories={(cats ?? []) as { name: string; slug: string }[]}
        existingNames={(prods ?? []).map((p) => p.name as string)}
      />
    </div>
  );
}
