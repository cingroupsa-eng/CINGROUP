import { colorHexFor, normalizeText } from "./colors";

/** Prenda lista para enviar al servidor (agrupa todas las filas con el mismo nombre). */
export interface ImportItem {
  key: string;
  rows: number[];
  name: string;
  category: string;
  price: number;
  compareAt: number | null;
  description: string | null;
  brand: string | null;
  isNew: boolean;
  isFeatured: boolean;
  publish: boolean;
  variants: { size: string; color_name: string; color_hex: string; stock: number }[];
}

export interface ParsedItem extends ImportItem {
  errors: string[];
  warnings: string[];
}

export interface ParseResult {
  items: ParsedItem[];
  fileErrors: string[];
  rowCount: number;
}

type Cell = string | number | boolean | Date | null | undefined;

const COLUMN_ALIASES: Record<string, string[]> = {
  name: ["nombre", "nombre de la prenda", "prenda", "producto"],
  category: ["categoria"],
  price: ["precio", "precio (gs)", "precio gs", "precio de venta"],
  compareAt: ["precio anterior", "precio antes", "precio tachado", "precio original"],
  color: ["color"],
  sizes: ["tallas y stock", "tallas", "talles", "talles y stock", "talla y stock"],
  description: ["descripcion"],
  brand: ["marca"],
  isNew: ["nuevo", "es nuevo"],
  isFeatured: ["destacada", "destacado"],
  publish: ["publicar", "publicada", "publicado"],
  hex: ["codigo de color", "codigo color", "hex", "color hex"],
};

const clean = (h: string) => normalizeText(h).replace(/[*:]/g, "").replace(/\(opcional\)/g, "").trim();

function cellText(c: Cell): string {
  if (c === null || c === undefined) return "";
  if (c instanceof Date) return "";
  return String(c).trim();
}

/** "Gs. 150.000" / 150000 / "150 000" / "150.000,00" → 150000 */
export function parsePrice(c: Cell): number | null {
  if (typeof c === "number") return Number.isFinite(c) && c > 0 ? Math.round(c) : null;
  let s = cellText(c);
  if (!s) return null;
  s = s.replace(/,\d{1,2}$/, "");
  const digits = s.replace(/\D/g, "");
  if (!digits) return null;
  const n = parseInt(digits, 10);
  return n > 0 ? n : null;
}

function parseBool(c: Cell, fallback: boolean): boolean {
  if (typeof c === "boolean") return c;
  const s = normalizeText(cellText(c));
  if (!s) return fallback;
  if (["si", "s", "x", "1", "true", "yes", "verdadero"].includes(s)) return true;
  if (["no", "n", "0", "false", "falso"].includes(s)) return false;
  return fallback;
}

/** "S:2, M:3, L:1" · "36=1; 37=2" · "M 4" · "Único: 5" */
export function parseSizes(c: Cell): { sizes: { size: string; stock: number }[]; errors: string[] } {
  const errors: string[] = [];
  const sizes: { size: string; stock: number }[] = [];
  if (c instanceof Date || (typeof c === "number" && !Number.isInteger(c))) {
    return {
      sizes,
      errors: ["Excel convirtió las tallas en hora/fecha. Escribí la columna como texto, por ejemplo: 38:2, 39:1"],
    };
  }
  const text = cellText(c);
  if (!text) return { sizes, errors: ["Faltan las tallas y el stock (ej.: S:2, M:3)"] };
  const tokens = text.split(/[,;\/\n|]+/).map((t) => t.trim()).filter(Boolean);
  for (const t of tokens) {
    const m = t.match(/^(.+?)\s*[:=]\s*(\d+)\s*(u|un|unid|unidades)?\.?$/i) ?? t.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)\s+(\d+)$/);
    if (!m) {
      errors.push(`Falta la cantidad en «${t}». Escribí talla y cantidad así: ${t.length <= 8 ? `${t}:1` : "M:3"}`);
      continue;
    }
    let size = m[1].trim();
    if (/^unico$/i.test(normalizeText(size))) size = "Único";
    else if (/^[a-z]{1,4}$/i.test(size)) size = size.toUpperCase();
    if (size.length > 30) {
      errors.push(`La talla «${size}» es demasiado larga`);
      continue;
    }
    const stock = parseInt(m[2], 10);
    if (sizes.some((s) => normalizeText(s.size) === normalizeText(size))) {
      errors.push(`La talla ${size} está repetida`);
      continue;
    }
    sizes.push({ size, stock });
  }
  return { sizes, errors };
}

const HEX = /^#?([0-9a-f]{6})$/i;

/**
 * Convierte las filas de la hoja en prendas agrupadas por nombre y valida cada una.
 * `categories` son los nombres/enlaces de las categorías existentes en la tienda.
 */
export function parseRows(rows: Cell[][], categories: { name: string; slug: string }[], existingNames: string[]): ParseResult {
  const fileErrors: string[] = [];
  const headerIdx = rows.findIndex((r) => r.some((c) => clean(cellText(c)) === "nombre" || clean(cellText(c)).startsWith("nombre")));
  if (headerIdx < 0) {
    return { items: [], rowCount: 0, fileErrors: ["No encontré la fila de títulos (con la columna «Nombre»). Usá la planilla modelo."] };
  }

  const header = rows[headerIdx].map((c) => clean(cellText(c)));
  const col: Partial<Record<keyof typeof COLUMN_ALIASES, number>> = {};
  (Object.keys(COLUMN_ALIASES) as (keyof typeof COLUMN_ALIASES)[]).forEach((k) => {
    const idx = header.findIndex((h) => COLUMN_ALIASES[k].includes(h));
    if (idx >= 0) col[k] = idx;
  });
  // "precio" no debe confundirse con "precio anterior"
  if (col.price === undefined) {
    const idx = header.findIndex((h) => h.startsWith("precio") && !h.includes("anterior") && !h.includes("antes"));
    if (idx >= 0) col.price = idx;
  }
  const missing = (["name", "category", "price", "color", "sizes"] as const).filter((k) => col[k] === undefined);
  if (missing.length) {
    const labels = { name: "Nombre", category: "Categoría", price: "Precio", color: "Color", sizes: "Tallas y stock" };
    fileErrors.push(`Faltan columnas obligatorias: ${missing.map((m) => labels[m]).join(", ")}.`);
    return { items: [], rowCount: 0, fileErrors };
  }

  const catByKey = new Map<string, string>();
  categories.forEach((c) => {
    catByKey.set(normalizeText(c.name), c.name);
    catByKey.set(normalizeText(c.slug), c.name);
  });
  const existing = new Set(existingNames.map(normalizeText));

  const byName = new Map<string, ParsedItem>();
  let rowCount = 0;

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const get = (k: keyof typeof COLUMN_ALIASES): Cell => (col[k] === undefined ? null : r[col[k]!]);
    const rowNum = i + 1;
    const name = cellText(get("name")).replace(/\s+/g, " ");
    const anyValue = r.some((c) => cellText(c) !== "" || typeof c === "number");
    if (!anyValue) continue;
    rowCount++;

    const key = normalizeText(name) || `__fila_${rowNum}`;
    let item = byName.get(key);
    const isFirst = !item;
    if (!item) {
      item = {
        key,
        rows: [],
        name,
        category: "",
        price: 0,
        compareAt: null,
        description: null,
        brand: null,
        isNew: true,
        isFeatured: false,
        publish: false,
        variants: [],
        errors: [],
        warnings: [],
      };
      byName.set(key, item);
    }
    item.rows.push(rowNum);
    const err = (m: string) => item!.errors.push(`Fila ${rowNum}: ${m}`);
    const warn = (m: string) => item!.warnings.push(`Fila ${rowNum}: ${m}`);

    if (!name) err("falta el nombre de la prenda");
    else if (name.length < 2 || name.length > 140) err("el nombre debe tener entre 2 y 140 caracteres");

    // Datos de la prenda: se toman de la primera fila; las siguientes sólo suman colores.
    const catRaw = cellText(get("category"));
    const price = parsePrice(get("price"));
    if (isFirst) {
      if (!catRaw) err("falta la categoría");
      else {
        const cat = catByKey.get(normalizeText(catRaw));
        if (!cat) err(`la categoría «${catRaw}» no existe. Usá una de: ${categories.map((c) => c.name).join(", ")}`);
        else item.category = cat;
      }
      if (!price) err("falta el precio o no es un número (ej.: 150000)");
      else item.price = price;
      const cmp = parsePrice(get("compareAt"));
      if (cmp && price && cmp <= price) warn("el precio anterior no es mayor al precio: se ignora");
      else if (cmp) item.compareAt = cmp;
      const desc = cellText(get("description"));
      item.description = desc ? desc.slice(0, 4000) : null;
      const brand = cellText(get("brand"));
      item.brand = brand ? brand.slice(0, 60) : null;
      item.isNew = parseBool(get("isNew"), true);
      item.isFeatured = parseBool(get("isFeatured"), false);
      item.publish = parseBool(get("publish"), false);
      if (existing.has(normalizeText(name))) item.warnings.push("Ya existe una prenda con este nombre en la tienda.");
    } else {
      if (price && price !== item.price) warn(`tiene otro precio; se usa el de la fila ${item.rows[0]} (${item.price})`);
      if (catRaw && catByKey.get(normalizeText(catRaw)) !== item.category) warn(`tiene otra categoría; se usa la de la fila ${item.rows[0]}`);
    }

    // Variantes de este color
    const colorName = cellText(get("color")).replace(/\s+/g, " ");
    if (!colorName) {
      err("falta el color (si es de un solo color, escribilo igual, ej.: Negro)");
      continue;
    }
    const colorLabel = colorName.charAt(0).toUpperCase() + colorName.slice(1);
    const hexRaw = cellText(get("hex"));
    let hex = HEX.test(hexRaw) ? `#${hexRaw.replace("#", "").toUpperCase()}` : colorHexFor(colorName);
    if (hexRaw && !HEX.test(hexRaw)) warn(`el código de color «${hexRaw}» no es válido (ej.: #1B2A4A)`);
    if (!hex) {
      hex = "#9E9E9E";
      warn(`no reconozco el color «${colorName}»: se mostrará gris. Podés poner su código en «Código de color»`);
    }
    const { sizes, errors } = parseSizes(get("sizes"));
    errors.forEach(err);
    for (const s of sizes) {
      const dup = item.variants.some(
        (v) => normalizeText(v.size) === normalizeText(s.size) && normalizeText(v.color_name) === normalizeText(colorLabel)
      );
      if (dup) {
        err(`la talla ${s.size} en color ${colorLabel} ya estaba en otra fila`);
        continue;
      }
      item.variants.push({ size: s.size, color_name: colorLabel, color_hex: hex, stock: s.stock });
    }
  }

  const items = Array.from(byName.values());
  items.forEach((it) => {
    if (!it.variants.length && !it.errors.length) it.errors.push(`Fila ${it.rows[0]}: no tiene tallas con stock`);
    if (it.variants.length > 80) it.errors.push("Demasiadas combinaciones de talla y color (máximo 80)");
  });
  if (rowCount > 1000) fileErrors.push("La planilla tiene más de 1000 filas. Dividila en varios archivos.");
  return { items, fileErrors, rowCount };
}

/** Lector CSV simple (acepta «;» o «,», comillas y BOM). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/)[0] ?? "";
  const delim = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
