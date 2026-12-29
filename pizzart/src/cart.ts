import { byId, type Product } from "./menu.ts";

/** groupId → ids de opciones elegidas */
export type Selection = Record<string, string[]>;
export interface Line { key: string; id: string; qty: number; sel: Selection }
export type Zone = "PCC" | "CDE";

export const ZONES: Record<Zone, { label: string; display: string; wa: string }> = {
  PCC: { label: "PCC", display: "0983 780 525", wa: "595983780525" },
  CDE: { label: "Ciudad del Este", display: "0983 213 010", wa: "595983213010" },
};

export const gs = (thousands: number) => "Gs. " + String(Math.round(thousands * 1000)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const defaults = (p: Product): Selection =>
  Object.fromEntries((p.groups ?? []).filter((g) => g.type === "one").map((g) => [g.id, [g.choices[0].id]]));

/** Precio unitario en miles: tamaño (si hay) + adicionales. */
export function unitPrice(p: Product, sel: Selection): number {
  let base = p.price, add = 0;
  for (const g of p.groups ?? [])
    for (const ch of g.choices)
      if (sel[g.id]?.includes(ch.id)) g.mode === "size" ? (base = ch.price) : (add += ch.price);
  return base + add;
}

/** Opciones legibles; los "one" con precio 0 también se muestran porque cocina los necesita. */
export function describe(p: Product, sel: Selection): string[] {
  return (p.groups ?? []).flatMap((g) => {
    const labels = g.choices.filter((ch) => sel[g.id]?.includes(ch.id)).map((ch) => ch.label);
    if (!labels.length) return [];
    if (g.type === "one") return g.id === "side" || g.id === "carne" ? [`${g.label}: ${labels[0]}`] : labels;
    return [`${g.label}: ${labels.join(", ")}`];
  });
}

export const keyOf = (id: string, sel: Selection) =>
  id + "|" + Object.keys(sel).sort().filter((k) => sel[k].length).map((k) => k + ":" + [...sel[k]].sort().join("+")).join("|");

export function addLine(lines: Line[], id: string, sel: Selection, qty = 1): Line[] {
  const key = keyOf(id, sel);
  return lines.some((l) => l.key === key)
    ? lines.map((l) => (l.key === key ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
    : [...lines, { key, id, sel, qty }];
}
export const setQty = (lines: Line[], key: string, qty: number) =>
  qty < 1 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, qty: Math.min(99, qty) } : l));

export const count = (lines: Line[]) => lines.reduce((n, l) => n + l.qty, 0);
export const total = (lines: Line[]) => lines.reduce((n, l) => n + l.qty * unitPrice(byId.get(l.id)!, l.sel), 0);

/** Descarta líneas guardadas que ya no existan o estén corruptas en la carta actual. */
export function sanitize(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((l): Line[] => {
    const p = byId.get(l?.id);
    if (!p || !Number.isInteger(l.qty) || l.qty < 1 || typeof l.sel !== "object" || !l.sel) return [];
    const sel = defaults(p);
    for (const g of p.groups ?? []) {
      const got = Array.isArray(l.sel[g.id]) ? g.choices.filter((ch) => l.sel[g.id].includes(ch.id)).map((ch) => ch.id) : [];
      if (got.length) sel[g.id] = g.type === "one" ? got.slice(0, 1) : got;
    }
    return [{ id: p.id, qty: Math.min(99, l.qty), sel, key: keyOf(p.id, sel) }];
  });
}

export function buildMessage(lines: Line[], zone: Zone, name: string, notes: string): string {
  const items = lines.map((l) => {
    const p = byId.get(l.id)!;
    const title = p.section === "pizzas" && p.name !== "PIZZART" ? "Pizza " + p.name : p.name === "PIZZART" ? "Pizza PIZZART" : p.name;
    return [`• ${l.qty} × ${title}`, ...describe(p, l.sel).map((d) => `   – ${d}`)].join("\n");
  });
  return [
    "Hola PIZZART, quisiera consultar este pedido:",
    items.join("\n"),
    `Total de referencia (carta enero 2025): ${gs(total(lines))}`,
    [`Zona: ${zone}.`, `Nombre: ${name.trim()}.`, notes.trim() && `Indicaciones: ${notes.trim()}`].filter(Boolean).join("\n"),
    "¿Podrían confirmar disponibilidad, importe final y entrega?",
  ].join("\n\n");
}
export const waLink = (zone: Zone, text?: string) =>
  `https://wa.me/${ZONES[zone].wa}` + (text ? `?text=${encodeURIComponent(text)}` : "");
