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

export type Mode = "retiro" | "delivery";
export const MODES: Record<Mode, string> = { retiro: "Retiro en el local", delivery: "Delivery" };
export interface Order { mode: Mode | ""; zone: Zone | ""; name: string; address: string; ref: string; notes: string }
export type Field = "mode" | "zone" | "name" | "address" | "ref";
export const emptyOrder = (): Order => ({ mode: "", zone: "", name: "", address: "", ref: "", notes: "" });

/** Campos que faltan, en el orden en que aparecen. Dirección y referencia solo se piden en delivery. */
export function missing(o: Order): Field[] {
  const need: Field[] = o.mode === "delivery" ? ["mode", "zone", "name", "address", "ref"] : ["mode", "zone", "name"];
  return need.filter((k) => !o[k].trim());
}
export const titleOf = (p: Product) => (p.section === "pizzas" ? "Pizza " + p.name : p.name);

/** Texto para WhatsApp. Los asteriscos son negrita de WhatsApp. Nunca afirma que el pedido esté confirmado. */
export function buildMessage(lines: Line[], o: Order): string {
  const one = (t: string) => t.trim().replace(/\s+/g, " ");
  const items = lines.map((l) => {
    const p = byId.get(l.id)!, u = unitPrice(p, l.sel);
    return [`• ${l.qty} × ${titleOf(p)}: ${gs(u * l.qty)}${l.qty > 1 ? ` (${gs(u)} c/u)` : ""}`, ...describe(p, l.sel).map((d) => `   – ${d}`)].join("\n");
  });
  const delivery = o.mode === "delivery";
  const data = [
    `*Modalidad:* ${o.mode ? MODES[o.mode] : "…"}`,
    `*Zona:* ${o.zone ? ZONES[o.zone].label : "…"}`,
    `*Nombre:* ${one(o.name) || "…"}`,
    ...(delivery ? [`*Dirección:* ${one(o.address) || "…"}`, `*Referencia:* ${one(o.ref) || "…"}`] : []),
  ];
  return [
    "Hola PIZZART, quisiera consultar este pedido:",
    data.join("\n"),
    "*Pedido*\n" + items.join("\n"),
    `*Total estimado:* ${gs(total(lines))}\n(Precios de la carta de enero 2025${delivery ? ", sin el envío" : ""})`,
    ...(o.notes.trim() ? [`*Observaciones:* ${o.notes.trim()}`] : []),
    delivery ? "¿Podrían confirmar disponibilidad, importe final, cobertura, costo y tiempo de entrega?" : "¿Podrían confirmar disponibilidad, importe final, dónde y a qué hora paso a retirar?",
  ].join("\n\n");
}
export const waLink = (zone: Zone, text?: string) =>
  `https://wa.me/${ZONES[zone].wa}` + (text ? `?text=${encodeURIComponent(text)}` : "");
