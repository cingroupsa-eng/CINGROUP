// Genera los SVG estáticos de cada pizza ilustrada (public/img/pz). Lo invoca vite.config.ts.
import { mkdirSync, writeFileSync } from "node:fs";
import { PRODUCTS } from "../src/menu.ts";
import { pizzaSVG } from "../src/pizza.ts";
export function writePizzas(dir = new URL("../public/img/pz/", import.meta.url)) {
  mkdirSync(dir, { recursive: true });
  const list = PRODUCTS.filter((p) => p.tops);
  for (const p of list) writeFileSync(new URL(p.id + ".svg", dir), pizzaSVG(p.id, p.tops));
  return list.length;
}
if (process.argv[1]?.endsWith("pizzas.mjs")) console.log(writePizzas(), "pizzas");
