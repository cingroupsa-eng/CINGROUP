/** Colores habituales en moda → código hex (para el círculo de color de la tienda). */
const COLORS: Record<string, string> = {
  negro: "#111111",
  blanco: "#FFFFFF",
  "blanco roto": "#F4F0E6",
  crudo: "#EFE6D2",
  crema: "#F3E9D2",
  marfil: "#F6F1E3",
  beige: "#E8D8C3",
  nude: "#E3BC9A",
  camel: "#C19A6B",
  arena: "#D8C3A5",
  "caqui": "#A89F75",
  "kaki": "#A89F75",
  marron: "#7B4B2A",
  chocolate: "#5A3A22",
  "cafe": "#6F4E37",
  gris: "#9E9E9E",
  "gris claro": "#C9C9C9",
  "gris oscuro": "#555555",
  "gris melange": "#A7A7A7",
  plateado: "#C0C0C0",
  plata: "#C0C0C0",
  dorado: "#C9A54C",
  oro: "#C9A54C",
  rosa: "#FFB6D0",
  "rosa palo": "#E8B4B8",
  "rosa viejo": "#C08081",
  "rosa bebe": "#F8C8DC",
  "rosado": "#FFB6D0",
  fucsia: "#F00072",
  magenta: "#D4006A",
  rojo: "#C8102E",
  bordo: "#6D1A36",
  bordeaux: "#6D1A36",
  vino: "#722F37",
  coral: "#FF7F6B",
  salmon: "#FA8072",
  naranja: "#F57C00",
  terracota: "#C46A4A",
  mostaza: "#D4A017",
  amarillo: "#F5D000",
  "verde": "#2E7D4F",
  "verde oliva": "#6B7B3A",
  oliva: "#6B7B3A",
  "verde militar": "#4B5320",
  "verde agua": "#7FD1B9",
  "verde menta": "#98D8C1",
  menta: "#98D8C1",
  "verde esmeralda": "#0E8C5A",
  azul: "#1F3A93",
  "azul marino": "#1B2A4A",
  marino: "#1B2A4A",
  "azul francia": "#2E5BBA",
  "azul rey": "#2747B8",
  celeste: "#9CC9F5",
  turquesa: "#30C5C5",
  jean: "#4A6FA5",
  denim: "#4A6FA5",
  lila: "#C8A2C8",
  lavanda: "#B9A7E0",
  violeta: "#7B3FA0",
  morado: "#6A2C8C",
  uva: "#5B2A6E",
  multicolor: "#B08BB5",
  estampado: "#B08BB5",
  animal: "#A0785A",
  "animal print": "#A0785A",
};

export const normalizeText = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** Devuelve el hex de un nombre de color conocido, o null si no lo reconoce. */
export function colorHexFor(name: string): string | null {
  const n = normalizeText(name);
  if (COLORS[n]) return COLORS[n];
  // "Azul marino oscuro" → "azul marino" → "azul"
  const words = n.split(" ");
  for (let i = words.length - 1; i > 0; i--) {
    const k = words.slice(0, i).join(" ");
    if (COLORS[k]) return COLORS[k];
  }
  return null;
}

export const KNOWN_COLOR_NAMES = Object.keys(COLORS);
