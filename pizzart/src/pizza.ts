/**
 * Ilustrador de pizzas: dibuja cada pizza con los ingredientes declarados en la carta.
 * Es determinista (misma pizza → mismo dibujo). Se usa en build (SVG estáticos)
 * y en vivo en la ficha, donde los extras caen sobre la pizza.
 */
const N = (n: number) => +n.toFixed(1);
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9), ((h ^ (h >>> 13)) >>> 0) / 4294967296);
}
function blob(r: number, wob: number, rnd: () => number, n = 14) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, q = r + (rnd() - 0.5) * wob;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    d += i ? "" : `M${N((pts[n - 1][0] + p[0]) / 2)} ${N((pts[n - 1][1] + p[1]) / 2)}`;
    d += `Q${N(p[0])} ${N(p[1])} ${N(m[0])} ${N(m[1])}`;
  }
  return d + "Z";
}

/** Cada ingrediente, dibujado centrado en 0,0. n = piezas por pizza. s = capa superior (hierbas). */
interface Top { n: number; d: string; top?: boolean; at0?: boolean }
const disc = (r: number, f: string, x = "") => `<circle r="${r}" fill="${f}"${x}/>`;
const T: Record<string, Top> = {
  pepperoni: { n: 9, d: disc(11.5, "#8E1420") + disc(10.2, "#C9242F") + `<path d="M-8-3A9 9 0 0 1 4-8" stroke="#E8605A" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-3" cy="2" r="1.3" fill="#F08A7C"/><circle cx="4" cy="-2" r="1.1" fill="#F08A7C"/><circle cx="3" cy="5" r="1.4" fill="#9C1822"/>` },
  calabresa: { n: 13, d: disc(8.6, "#7C1A12") + disc(7.4, "#B8402A") + `<circle cx="-2.5" cy="-2" r="1.5" fill="#EBB08E"/><circle cx="3" cy="1" r="1.2" fill="#EBB08E"/><circle cx="-1" cy="4" r="1.2" fill="#EBB08E"/>` },
  tomate: { n: 7, d: disc(13, "#B3140F") + disc(11.6, "#EE4030") + `<g fill="#FFB489"><ellipse cx="0" cy="-6" rx="2.6" ry="3.8"/><ellipse cx="0" cy="-6" rx="2.6" ry="3.8" transform="rotate(72)"/><ellipse cx="0" cy="-6" rx="2.6" ry="3.8" transform="rotate(144)"/><ellipse cx="0" cy="-6" rx="2.6" ry="3.8" transform="rotate(216)"/><ellipse cx="0" cy="-6" rx="2.6" ry="3.8" transform="rotate(288)"/></g>` },
  cherry: { n: 9, d: disc(7.4, "#A80F0F") + disc(6.8, "#F03A2C") + `<ellipse cx="-2.4" cy="0" rx="1.7" ry="3.4" fill="#FFC79C"/><ellipse cx="2.4" cy="0" rx="1.7" ry="3.4" fill="#FFC79C"/>` },
  albahaca: { n: 6, top: true, d: `<path d="M-11 0C-7-9 6-9 12 0C6 8-7 8-11 0Z" fill="#1F6B2A"/><path d="M-11 0C-7-9 6-9 12 0Z" fill="#2F8F3B"/><path d="M-13 0H9" stroke="#8CCB74" stroke-width="1"/>` },
  rucula: { n: 9, top: true, d: `<path d="M-14 0C-9-3-9-7-5-6C-4-9 1-9 2-6C7-8 12-4 13 0C11 4 7 7 2 5C1 9-4 8-5 5C-9 7-9 3-14 0Z" fill="#3F8A2E"/><path d="M-17 0H10" stroke="#A9D980" stroke-width="1.3"/>` },
  crudo: { n: 7, d: `<path d="M-15-5C-8-12-3-3 4-9C10-13 17-6 14 1C18 7 9 13 3 8C-3 13-8 6-13 9C-19 6-13 0-15-5Z" fill="#C64351"/><path d="M-12-3C-6-8-2 1 5-4C9-7 12-3 11 1" stroke="#FFD0C8" stroke-width="2.6" fill="none"/><path d="M-11 5C-6 1-2 8 5 4" stroke="#F29A97" stroke-width="2" fill="none"/>` },
  jamon: { n: 11, d: `<rect x="-8" y="-7" width="16" height="14" rx="3" fill="#D96C7C"/><rect x="-7" y="-6.4" width="14" height="11.6" rx="2.6" fill="#F7A3AC"/><path d="M-4-2L3-3M-2 2L4 1" stroke="#FFD3D6" stroke-width="1.4"/>` },
  bacon: { n: 9, d: `<path d="M-15-3C-10-8-6 1 0-3C5-7 10 1 15-3L15 4C10 8 5 0 0 4C-6 8-10-1-15 4Z" fill="#8E2118"/><path d="M-15 0C-10-4-6 4 0 0C5-4 10 4 15 0" stroke="#F3B79A" stroke-width="2.3" fill="none"/>` },
  morada: { n: 9, d: `<path d="M-11 4A11 11 0 0 1 11 4" stroke="#7B1F6E" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-10.4 4.6A10.4 10.4 0 0 1 10.4 4.6" stroke="#E7B4DC" stroke-width="1.2" fill="none"/><path d="M-6 5A6 6 0 0 1 6 5" stroke="#A14A95" stroke-width="2" fill="none" stroke-linecap="round"/>` },
  cebolla: { n: 9, d: `<path d="M-11 4A11 11 0 0 1 11 4" stroke="#D9BE7E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-11 4A11 11 0 0 1 11 4" stroke="#FFF8E2" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-6 5A6 6 0 0 1 6 5" stroke="#FFF8E2" stroke-width="2.2" fill="none" stroke-linecap="round"/>` },
  morron: { n: 9, d: `<path d="M-12 3C-6-8 6-8 12 3" stroke="#9E120F" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M-12 2.4C-6-8.4 6-8.4 12 2.4" stroke="#E8392B" stroke-width="3.4" fill="none" stroke-linecap="round"/>` },
  locote: { n: 8, d: `<path d="M-12 3C-6-8 6-8 12 3" stroke="#2D6A1E" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M-12 2.4C-6-8.4 6-8.4 12 2.4" stroke="#6DB33F" stroke-width="3.2" fill="none" stroke-linecap="round"/>` },
  pollo: { n: 10, d: `<path d="M-10-2C-8-9 2-9 7-6C13-3 11 6 4 7C-3 9-12 6-10-2Z" fill="#C98A45"/><path d="M-8-3C-6-8 2-7 6-5C10-3 8 3 3 4C-3 5-9 3-8-3Z" fill="#F4D7A1"/><path d="M-4-3L3-2M-3 1L4 1" stroke="#B9722F" stroke-width="1.6" stroke-linecap="round"/>` },
  camaron: { n: 6, d: `<path d="M9-8C-4-14-14-4-10 5C-7 12 3 13 7 8C3 8-2 6-2 1C-2-4 4-5 9-8Z" fill="#E2643A"/><path d="M8-8C-3-12-12-4-8 4" stroke="#FFC5A3" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M7 8L13 5L12 12Z" fill="#E2643A"/><path d="M-9 0L-3 0M-6-7L-1-3" stroke="#FFE0CC" stroke-width="1.2"/>` },
  aji: { n: 9, top: true, d: `<ellipse rx="5" ry="4" fill="none" stroke="#C4120E" stroke-width="2.6"/><circle r="1.1" fill="#FFE39B"/>` },
  aceituna: { n: 10, d: disc(5, "none", ` stroke="#17131A" stroke-width="4"`) + `<path d="M-5-3A6 6 0 0 1 0-6" stroke="#6A5F72" stroke-width="1.2" fill="none"/>` },
  champi: { n: 8, d: `<path d="M-10 1C-10-9 10-9 10 1C8 4 5 3 3 2L4 9H-4L-3 2C-5 3-8 4-10 1Z" fill="#B79873"/><path d="M-8 0C-7-7 7-7 8 0C6 2 4 1 2 1L2.6 7H-2.6L-2 1C-4 1-6 2-8 0Z" fill="#F6E8D0"/>` },
  huevo: { n: 6, d: `<ellipse rx="10.5" ry="9" fill="#D9D2C0"/><ellipse rx="9.8" ry="8.2" fill="#FFFDF4"/>` + disc(4.8, "#F8B71C") },
  choclo: { n: 34, d: `<path d="M-3-2C-2-4 2-4 3-2L2 3H-2Z" fill="#D98F00"/><path d="M-2.4-2C-1.6-3.6 1.6-3.6 2.4-2L1.6 1.6H-1.6Z" fill="#FFDE3B"/>` },
  palmito: { n: 10, d: disc(8, "#CDB982") + disc(7.2, "#FFF9E6") + disc(4.4, "none", ` stroke="#E2D2A2" stroke-width="1.2"`) + disc(1.8, "#EADDB4") },
  azul: { n: 12, d: `<path d="M-6-2L-1-6L6-3L5 4L-2 6L-6 3Z" fill="#F4F3EA"/><circle cx="-1" cy="-1" r="1.8" fill="#5275A8"/><circle cx="3" cy="2" r="1.2" fill="#3E5F92"/><circle cx="-3" cy="3" r="1" fill="#5275A8"/>` },
  parmesano: { n: 11, top: true, d: `<path d="M-9 1L-3-4L8-2L10 1L1 4Z" fill="#E6CB82"/><path d="M-9 1L-3-4L8-2L9-1L0 2Z" fill="#FFF3C9"/>` },
  catupiry: { n: 7, d: `<path d="M-11 0C-10-9 0-11 6-8C14-5 12 6 5 8C-2 12-13 8-11 0Z" fill="#E9D9A6"/><path d="M-9-1C-8-8 0-9 5-6C10-4 9 3 3 5C-3 8-11 5-9-1Z" fill="#FFFBE8"/>` },
  mozzarella: { n: 7, d: `<path d="M-12 0C-10-8 0-9 6-7C14-4 13 6 5 8C-3 11-14 7-12 0Z" fill="#FFF1B8"/><path d="M-6-3C-2-6 4-5 6-2" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>` },
  tradicional: { n: 12, d: `<rect x="-7" y="-2.4" width="14" height="4.8" rx="2.2" fill="#F6B53A"/><rect x="-6" y="-2" width="12" height="2.2" rx="1" fill="#FFDD7F"/>` },
  bufala: { n: 6, d: disc(13, "#E5DBC0") + `<path d="${blob(12, 3, rng("buf"))}" fill="#FFFEFA"/><path d="M-6-5A8 8 0 0 1 3-8" stroke="#fff" stroke-width="2" fill="none"/>` },
  burrata: { n: 1, at0: true, d: `<circle r="25" fill="#D9CDAE"/><path d="${blob(24, 4, rng("bur"))}" fill="#FFFEFA"/><path d="M-12-4C-6-12 6-12 12-3C6 1 4 10-2 11C-8 10-8 2-12-4Z" fill="#F3EBD3"/><path d="M-6-2C-1-7 5-5 6-1" stroke="#fff" stroke-width="3" fill="none"/>` },
  pesto: { n: 9, top: true, d: `<path d="M-9 1C-6-5 1-3 5-5C10-4 8 3 3 4C-2 7-10 6-9 1Z" fill="#3E7D22"/><circle cx="-3" cy="0" r="1.3" fill="#A7CF5E"/><circle cx="3" cy="-1" r="1" fill="#A7CF5E"/>` },
  verdeo: { n: 20, top: true, d: disc(2.6, "none", ` stroke="#4FA337" stroke-width="1.9"`) },
  ajo: { n: 11, d: `<path d="M-5 3C-6-4 1-8 5-4C6 1 1 6-5 3Z" fill="#B9762B"/><path d="M-3.6 2C-4-3 1-6 4-3C4 0 1 4-3.6 2Z" fill="#F3D48E"/>` },
  atun: { n: 12, d: `<path d="M-8-1L-3-6L4-5L8 0L4 5L-4 5Z" fill="#A5755C"/><path d="M-6-1L-2-4L4-3L5 0L0 2Z" fill="#DDB39A"/>` },
  alcaparra: { n: 16, top: true, d: disc(2.8, "#4A6A1F") + `<circle cx="-.8" cy="-.8" r="1" fill="#A5BE5B"/>` },
  anchoa: { n: 8, d: `<path d="M-15 0C-8-6 6-5 14 0C6 4-8 5-15 0Z" fill="#6E4436"/><path d="M-12 0C-5-2 4-2 11 0" stroke="#C9A08A" stroke-width="1.4" fill="none"/>` },
  oregano: { n: 26, top: true, d: `<ellipse rx="1.9" ry="1" fill="#456B26"/>` },
  rallado: { n: 0, d: "" },
  golf: { n: 0, d: "" }, ddl: { n: 0, d: "" }, nutella: { n: 0, d: "" }, canela: { n: 0, d: "" }, borde: { n: 0, d: "" },
  banana: { n: 12, d: disc(8.4, "#D8B35A") + disc(7.4, "#FFF3C4") + `<g fill="#8A6B2C"><circle cx="0" cy="-2.2" r=".9"/><circle cx="2" cy="1.2" r=".9"/><circle cx="-2" cy="1.2" r=".9"/></g>` },
  frutilla: { n: 12, d: `<path d="M0 10C-10 4-10-7-4-8C-1-9 1-9 4-8C10-7 10 4 0 10Z" fill="#C40F24"/><path d="M0 7C-6 2-6-4-2-5C0-5 0-5 2-5C6-4 6 2 0 7Z" fill="#FF7C79"/><path d="M0 4C-2 1-2-2 0-3C2-2 2 1 0 4Z" fill="#FFE3DC"/>` },
};
/** Extra de la carta → ingrediente dibujable */
export const EXTRA_TOP: Record<string, string> = {
  catupiry: "catupiry", mozzarella: "mozzarella", tradicional: "tradicional", roquefort: "azul",
  cebolla: "cebolla", locote: "locote", palmito: "palmito", rucula: "rucula", aceitunas: "aceituna", choclo: "choclo",
  "aji-picante": "aji", morrones: "morron", "ajo-tostado": "ajo",
  pepperoni: "pepperoni", calabresa: "calabresa", bacon: "bacon", pollo: "pollo", "jamon-crudo": "crudo", jamon: "jamon",
  atun: "atun", anchoas: "anchoa", "borde-relleno": "borde",
};

const drizzle = (color: string, w: number, rnd: () => number) => {
  let d = "";
  for (let i = 0; i <= 90; i++) {
    const a = i * 0.28, r = 8 + i * 0.62 + (rnd() - 0.5) * 3;
    d += `${i ? "L" : "M"}${N(Math.cos(a) * r)} ${N(Math.sin(a) * r)}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
};

/** `fresh`: ingredientes recién sumados; reciben la clase .drop para animarse. */
export function pizzaSVG(id: string, tops: string[], fresh: string[] = [], extras: string[] = []): string {
  const rnd = rng(id), all = [...tops, ...extras], has = (t: string) => all.includes(t);
  const sweet = has("ddl") || has("nutella");
  const char = Array.from({ length: 15 }, () => {
    const a = rnd() * 6.28, r = 89 + rnd() * 5;
    return `<ellipse cx="${N(Math.cos(a) * r)}" cy="${N(Math.sin(a) * r)}" rx="${N(2 + rnd() * 5)}" ry="${N(1.6 + rnd() * 2.6)}" fill="#7A3A12" opacity="${N(0.35 + rnd() * 0.4)}" transform="rotate(${N((a * 180) / Math.PI + 90)} ${N(Math.cos(a) * r)} ${N(Math.sin(a) * r)})"/>`;
  }).join("");
  const base = sweet
    ? `<path d="${blob(83, 4, rnd, 20)}" fill="${has("nutella") ? "#4A2312" : "#B4692A"}"/><path d="${blob(72, 8, rnd, 14)}" fill="${has("nutella") ? "#5F2F18" : "#CE8436"}"/>`
    : `<path d="${blob(85, 3, rnd, 20)}" fill="#C92A16"/><path d="${blob(81, 6, rnd, 22)}" fill="#F6B93B"/><path d="${blob(74, 12, rnd, 16)}" fill="#FFD766"/>` +
      Array.from({ length: 11 }, () => {
        const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 60, s = 5 + rnd() * 9;
        return `<ellipse cx="${N(Math.cos(a) * r)}" cy="${N(Math.sin(a) * r)}" rx="${N(s)}" ry="${N(s * 0.75)}" fill="${rnd() > 0.35 ? "#FFE99F" : "#E59A2C"}" opacity=".8"/>`;
      }).join("");

  // Cada ingrediente reparte sus piezas en espiral áurea con fase propia; los repetidos densifican.
  const seen: Record<string, number> = {};
  const draw = (t: string, isFresh: boolean) => {
    const def = T[t]; if (!def?.n) return "";
    const k = (seen[t] = (seen[t] ?? 0) + 1);
    const r0 = rng(id + t + k), phase = r0() * 6.28;
    const distinct = all.filter((x) => T[x]?.n && !T[x].top).length;
    const n = def.at0 ? 1 : Math.max(5, Math.round(def.n * (distinct > 3 ? 0.72 : distinct > 2 ? 0.86 : 1)));
    let s = "";
    for (let i = 0; i < n; i++) {
      const R = def.at0 ? 0 : 67 * Math.sqrt((i + 0.6) / n), a = phase + i * 2.39996 + (r0() - 0.5) * 0.25;
      const x = N(Math.cos(a) * R), y = N(Math.sin(a) * R);
      s += `<g transform="translate(${x} ${y}) rotate(${Math.round(r0() * 360)}) scale(${def.n > 15 ? 1.15 : 1.32})">${isFresh ? `<g class="drop" style="animation-delay:${i * 28}ms">${def.d}</g>` : def.d}</g>`;
    }
    return `<g filter="url(#sh)">${s}</g>`;
  };
  const items = [...tops.map((t) => [t, false] as const), ...extras.map((t) => [t, fresh.includes(t)] as const)];
  const layer = (top: boolean) => items.filter(([t]) => !!T[t]?.top === top).map(([t, f]) => draw(t, f)).join("");
  const specks = (col: string, n: number, lo: number, hi: number) => Array.from({ length: n }, () => {
    const a = rnd() * 6.28, r = lo + rnd() * (hi - lo);
    return `<rect x="${N(Math.cos(a) * r)}" y="${N(Math.sin(a) * r)}" width="${N(2 + rnd() * 4)}" height="1.4" fill="${col}" transform="rotate(${N(rnd() * 180)} ${N(Math.cos(a) * r)} ${N(Math.sin(a) * r)})"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-102 -102 204 204"><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.6" stdDeviation=".7" flood-color="#5A1A00" flood-opacity=".45"/></filter><radialGradient id="cr"><stop offset=".74" stop-color="#C97B2C"/><stop offset=".86" stop-color="#F0B863"/><stop offset=".95" stop-color="#DE9440"/><stop offset="1" stop-color="#A85A1C"/></radialGradient></defs>` +
    `<path d="${blob(97, 5, rnd, 24)}" fill="url(#cr)"/>${char}` +
    (has("borde") ? `<circle r="91" fill="none" stroke="#FFE08A" stroke-width="7" stroke-dasharray="17 9" stroke-linecap="round"/><circle r="91" fill="none" stroke="#fff6cf" stroke-width="2" stroke-dasharray="10 16" stroke-linecap="round"/>` : "") +
    (has("rallado") ? specks("#FFF1BC", 130, 80, 95) : "") +
    base + layer(false) + (has("golf") ? drizzle("#F0835F", 3.4, rnd) : "") + layer(true) +
    (has("canela") ? specks("#7A3A12", 60, 4, 70) : "") + `</svg>`;
}
