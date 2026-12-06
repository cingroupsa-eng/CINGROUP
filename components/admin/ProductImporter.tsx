"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, Download, FileSpreadsheet, ImagePlus, Loader2, RotateCcw, UploadCloud, XCircle } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { useToast } from "./Toast";
import { parseCsv, parseRows, type ParsedItem } from "@/lib/import/parse";
import { importProductsBatch, type ImportItemResult } from "@/lib/actions/import";
import { cn, formatPYG } from "@/lib/utils";

const BATCH = 10;

type Phase = "idle" | "reading" | "preview" | "importing" | "done";

export function ProductImporter({
  categories,
  existingNames,
}: {
  categories: { name: string; slug: string }[];
  existingNames: string[];
}) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [fileName, setFileName] = useState("");
  const [items, setItems] = useState<ParsedItem[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [mode, setMode] = useState<"skip" | "update">("skip");
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ImportItemResult[]>([]);
  const [dragging, setDragging] = useState(false);

  const valid = useMemo(() => items.filter((i) => i.errors.length === 0), [items]);
  const invalid = useMemo(() => items.filter((i) => i.errors.length > 0), [items]);
  const existingCount = useMemo(() => valid.filter((i) => i.warnings.some((w) => w.startsWith("Ya existe"))).length, [valid]);
  const toImport = mode === "skip" ? valid.length - existingCount : valid.length;
  const variantCount = valid.reduce((s, i) => s + i.variants.length, 0);
  const unitCount = valid.reduce((s, i) => s + i.variants.reduce((a, v) => a + v.stock, 0), 0);

  const reset = () => {
    setPhase("idle");
    setItems([]);
    setFileErrors([]);
    setResults([]);
    setProgress(0);
    setFileName("");
  };

  const readFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast("error", "El archivo supera 10 MB.");
    const isCsv = /\.csv$/i.test(file.name) || file.type === "text/csv";
    const isXlsx = /\.xlsx$/i.test(file.name);
    if (!isCsv && !isXlsx) return toast("error", "Subí la planilla en formato Excel (.xlsx) o CSV.");
    setPhase("reading");
    setFileName(file.name);
    try {
      let rows: (string | number | boolean | Date | null)[][];
      if (isCsv) {
        rows = parseCsv(await file.text());
      } else {
        const { default: readXlsxFile } = await import("read-excel-file/browser");
        const sheets = await readXlsxFile(file);
        const sheet = sheets.find((x) => x.sheet.trim().toLowerCase() === "prendas") ?? sheets[0];
        rows = (sheet?.data ?? []) as typeof rows;
      }
      const parsed = parseRows(rows, categories, existingNames);
      setItems(parsed.items);
      setFileErrors(parsed.fileErrors);
      if (!parsed.items.length && !parsed.fileErrors.length) setFileErrors(["La planilla no tiene prendas cargadas debajo de los títulos."]);
      setPhase("preview");
    } catch {
      setPhase("idle");
      toast("error", "No pude leer el archivo. Asegurate de que sea la planilla modelo guardada como Excel (.xlsx).");
    }
  };

  const runImport = async () => {
    setPhase("importing");
    setProgress(0);
    const all: ImportItemResult[] = [];
    for (let i = 0; i < valid.length; i += BATCH) {
      const chunk = valid.slice(i, i + BATCH);
      const res = await importProductsBatch({
        mode,
        items: chunk.map(({ key, name, category, price, compareAt, description, brand, isNew, isFeatured, publish, variants }) => ({
          key,
          name,
          category,
          price,
          compareAt,
          description,
          brand,
          isNew,
          isFeatured,
          publish,
          variants,
        })),
      });
      if (!res.ok) {
        toast("error", res.error);
        chunk.forEach((c) => all.push({ key: c.key, name: c.name, status: "error", message: res.error }));
        // Si la sesión expiró, no tiene sentido seguir.
        if (/sesión|permisos/i.test(res.error)) {
          valid.slice(i + BATCH).forEach((c) => all.push({ key: c.key, name: c.name, status: "error", message: "No se procesó." }));
          break;
        }
      } else {
        all.push(...res.results);
      }
      setProgress(Math.min(valid.length, i + BATCH));
      setResults([...all]);
    }
    setResults(all);
    setPhase("done");
    const created = all.filter((r) => r.status === "created").length;
    if (created) toast("success", `${created} prenda(s) creada(s) ✨`);
  };

  // ── 1. Inicio ───────────────────────────────────────────────
  if (phase === "idle" || phase === "reading") {
    return (
      <div className="space-y-5">
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            { n: 1, t: "Descargá la planilla", d: "Una fila por cada color de cada prenda." },
            { n: 2, t: "Completala", d: "En Excel, Google Sheets o el celular. Tallas así: S:2, M:3" },
            { n: 3, t: "Subila aquí", d: "Vas a ver una vista previa antes de importar." },
          ].map((s) => (
            <li key={s.n} className="rounded-2xl border border-maleja-pastel/50 bg-white p-4">
              <span className="font-serif text-2xl italic text-maleja-deep">{s.n}</span>
              <p className="mt-1 font-medium text-ink">{s.t}</p>
              <p className="text-sm text-ink-soft">{s.d}</p>
            </li>
          ))}
        </ol>

        <a href="/plantillas/plantilla-prendas.xlsx" download className={buttonStyles("dark", "md", "w-full sm:w-auto")}>
          <Download className="size-4" /> Descargar planilla modelo (.xlsx)
        </a>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            readFile(e.dataTransfer.files[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center",
            "transition-[background-color,border-color,transform] duration-200 ease-lux",
            "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-maleja",
            dragging ? "scale-[1.01] border-maleja bg-white" : "border-maleja-pastel bg-white/60 hover:border-maleja hover:bg-white"
          )}
        >
          {phase === "reading" ? (
            <Loader2 aria-hidden className="size-8 animate-spin text-maleja" />
          ) : (
            <UploadCloud aria-hidden className="size-8 text-maleja" strokeWidth={1.5} />
          )}
          <span className="mt-3 text-sm font-medium text-ink">
            {phase === "reading" ? `Leyendo ${fileName}…` : "Arrastrá la planilla completa o tocá para elegirla"}
          </span>
          <span className="mt-1 text-xs text-ink-soft">Excel (.xlsx) o CSV · hasta 1000 filas</span>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
            className="sr-only"
            disabled={phase === "reading"}
            onChange={(e) => {
              readFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    );
  }

  // ── 3. Importando / resultado ───────────────────────────────
  if (phase === "importing" || phase === "done") {
    const count = (s: ImportItemResult["status"]) => results.filter((r) => r.status === s).length;
    const failed = results.filter((r) => r.status === "error");
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-maleja-pastel/50 bg-white p-5" aria-live="polite">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-ink">{phase === "importing" ? "Importando prendas…" : "Importación terminada"}</span>
            <span className="tabular-nums text-ink-soft">
              {progress} / {valid.length}
            </span>
          </div>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-maleja-pastel/40"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={valid.length}
            aria-valuenow={progress}
            aria-label="Progreso de la importación"
          >
            <div
              className="h-full origin-left rounded-full bg-maleja transition-transform duration-300 ease-lux"
              style={{ transform: `scaleX(${valid.length ? progress / valid.length : 0})` }}
            />
          </div>
          {phase === "importing" && <p className="mt-3 text-xs text-ink-soft">No cierres esta pantalla hasta que termine.</p>}
          {phase === "done" && (
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[
                { k: "Creadas", v: count("created"), tone: "text-ok-deep" },
                { k: "Actualizadas", v: count("updated"), tone: "text-ink" },
                { k: "Omitidas", v: count("skipped"), tone: "text-ink-soft" },
                { k: "Con error", v: count("error"), tone: "text-red-600" },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-xs text-ink-soft">{s.k}</dt>
                  <dd className={cn("text-2xl font-semibold tabular-nums", s.tone)}>{s.v}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {phase === "done" && failed.length > 0 && (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <h2 className="font-medium text-red-700">No se pudieron guardar</h2>
            <ul className="mt-2 space-y-1 text-sm text-red-700">
              {failed.map((r) => (
                <li key={r.key}>
                  <strong>{r.name}:</strong> {r.message}
                </li>
              ))}
            </ul>
          </section>
        )}

        {phase === "done" && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {count("created") > 0 && (
              <Link href="/admin/productos?estado=sin-fotos" className={buttonStyles("primary", "md")}>
                <ImagePlus className="size-4" /> Agregar fotos a las prendas nuevas
              </Link>
            )}
            <Link href="/admin/productos" className={buttonStyles("outline", "md")}>
              Ver productos
            </Link>
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="size-4" /> Importar otra planilla
            </Button>
          </div>
        )}
      </div>
    );
  }

  // ── 2. Vista previa ─────────────────────────────────────────
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-maleja-pastel/50 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <FileSpreadsheet aria-hidden className="mt-0.5 size-5 shrink-0 text-ok-deep" />
          <div>
            <p className="font-medium text-ink">{fileName}</p>
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">{valid.length}</span> prendas listas · {variantCount} combinaciones talla/color ·{" "}
              <span className="tabular-nums">{unitCount}</span> unidades
              {invalid.length > 0 && (
                <>
                  {" · "}
                  <span className="font-semibold text-red-600">{invalid.length} con errores</span>
                </>
              )}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw className="size-4" /> Elegir otro archivo
        </Button>
      </section>

      {fileErrors.length > 0 && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {fileErrors.map((e) => (
            <p key={e}>{e}</p>
          ))}
        </div>
      )}

      {existingCount > 0 && (
        <fieldset className="rounded-2xl border border-amber-300/70 bg-amber-50 p-4">
          <legend className="sr-only">Prendas que ya existen</legend>
          <p className="text-sm text-amber-900">
            <strong>{existingCount}</strong> {existingCount === 1 ? "prenda ya existe" : "prendas ya existen"} en la tienda con el mismo nombre. ¿Qué hago con ellas?
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["skip", "Omitirlas", "No se toca nada de esas prendas."],
                ["update", "Actualizar precio y stock", "Conserva fotos y descripción; suma tallas/colores nuevos."],
              ] as const
            ).map(([v, t, d]) => (
              <label
                key={v}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border bg-white p-3 text-sm",
                  "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-maleja",
                  mode === v ? "border-ink" : "border-amber-200"
                )}
              >
                <input type="radio" name="import-mode" value={v} checked={mode === v} onChange={() => setMode(v)} className="mt-0.5 accent-[#211820]" />
                <span>
                  <span className="block font-medium text-ink">{t}</span>
                  <span className="block text-xs text-ink-soft">{d}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {invalid.length > 0 && (
        <section aria-labelledby="err-title">
          <h2 id="err-title" className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-700">
            <XCircle aria-hidden className="size-4" /> Para corregir en la planilla (no se importan)
          </h2>
          <ul className="space-y-2">
            {invalid.map((it) => (
              <li key={it.key} className="rounded-2xl border border-red-200 bg-white p-4">
                <p className="font-medium text-ink">{it.name || "(sin nombre)"}</p>
                <ul className="mt-1 space-y-0.5 text-sm text-red-700">
                  {it.errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      {valid.length > 0 && (
        <section aria-labelledby="ok-title">
          <h2 id="ok-title" className="mb-2 flex items-center gap-2 text-sm font-semibold text-ok-deep">
            <CheckCircle2 aria-hidden className="size-4" /> Listas para importar
          </h2>
          <ul className="divide-y divide-maleja-pastel/40 overflow-hidden rounded-2xl border border-maleja-pastel/50 bg-white">
            {valid.map((it) => {
              const colors = Array.from(new Map(it.variants.map((v) => [v.color_name, v.color_hex])));
              const stock = it.variants.reduce((s, v) => s + v.stock, 0);
              const exists = it.warnings.some((w) => w.startsWith("Ya existe"));
              const otherWarnings = it.warnings.filter((w) => !w.startsWith("Ya existe"));
              return (
                <li key={it.key} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
                        {it.name}
                        {exists && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
                            {mode === "skip" ? "Ya existe · se omite" : "Ya existe · se actualiza"}
                          </span>
                        )}
                        {it.publish && <span className="rounded-full bg-ok-deep/10 px-2 py-0.5 text-[11px] font-medium text-ok-deep">Se publica</span>}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {it.category} · <span className="font-semibold tabular-nums text-ink">{formatPYG(it.price)}</span>
                        {it.compareAt && <span className="ml-1 line-through">{formatPYG(it.compareAt)}</span>}
                        {it.brand && ` · ${it.brand}`} · {stock} u.
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                        {colors.map(([name, hex]) => (
                          <span key={name} className="inline-flex items-center gap-1.5">
                            <span aria-hidden className="size-3 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: hex }} />
                            {name}:{" "}
                            {it.variants
                              .filter((v) => v.color_name === name)
                              .map((v) => `${v.size}×${v.stock}`)
                              .join(" ")}
                          </span>
                        ))}
                      </p>
                    </div>
                  </div>
                  {otherWarnings.length > 0 && (
                    <details className="group mt-2">
                      <summary className="inline-flex min-h-[32px] cursor-pointer list-none items-center gap-1 text-xs font-medium text-amber-700">
                        <AlertTriangle aria-hidden className="size-3.5" /> {otherWarnings.length} aviso(s)
                        <ChevronDown aria-hidden className="size-3.5 transition-transform group-open:rotate-180" />
                      </summary>
                      <ul className="mt-1 space-y-0.5 text-xs text-amber-800">
                        {otherWarnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="sticky bottom-[calc(66px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 rounded-2xl border border-maleja-pastel/50 bg-white/95 p-3 sm:flex-row sm:items-center sm:justify-between lg:bottom-4">
        <p className="px-1 text-xs text-ink-soft">
          {invalid.length > 0
            ? `Se importan sólo las ${valid.length} prendas sin errores. Podés corregir las demás y subir la planilla otra vez.`
            : "Las prendas sin «Publicar: Sí» quedan ocultas hasta que les agregues fotos."}
        </p>
        <Button size="lg" disabled={!toImport} onClick={runImport} className="shrink-0">
          Importar {toImport} {toImport === 1 ? "prenda" : "prendas"}
        </Button>
      </div>
    </div>
  );
}
