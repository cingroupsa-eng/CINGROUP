// dist/ → dist/pizzart-demo.html: un solo archivo autocontenido para mostrar la demo sin publicarla.
import { readFileSync, writeFileSync } from "node:fs";
const D = new URL("../dist/", import.meta.url), rd = (p, e) => readFileSync(new URL(p, D), e);
const mime = { webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", jpg: "image/jpeg" };
const uri = (p) => `data:${mime[p.split(".").pop()]};base64,${rd(p, "base64")}`;
let html = rd("index.html", "utf8");
html = html.replace(/<link rel="preload"[^>]*>\n?/g, "").replace(/<meta property="og:image"[^>]*>\n?/, "");
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, p) => {
  const dir = p.replace(/[^/]+$/, "");
  return `<style>${rd(p, "utf8").replace(/@font-face\s*\{[^}]*\}/g, (f) => (/-latin-wght/.test(f) ? f : "")).replace(/url\(["']?(?:\.\/)?([^)"']+\.woff2)["']?\)/g, (_, f) => `url(${uri(dir + f)})`).replace(/,\s*url\([^)]+\.woff\)\s*format\([^)]+\)/g, "")}</style>`;
});
let js = "";
html = html.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>\n?/g, (_, p) => ((js += rd(p, "utf8")), ""));
// Cada imagen se incrusta una sola vez; las repetidas y las pizzas las completa main.ts.
const seen = new Set();
html = html.replace(/ srcset="[^"]*" sizes="[^"]*"/g, "").replace(/ data-pz="([^"]+)" src="[^"]+"/g, ' data-pz="$1"')
  .replace(/ src="(img\/[^"]+)"/g, (_, p) => ` data-src-id="${p}"` + (seen.has(p) ? "" : (seen.add(p), ` src="${uri(p)}"`)))
  .replace(/(href|data-lazy)="((?:img\/)?[\w-]+\.(?:webp|svg))"/g, (_, a, p) => `${a}="${uri(p)}"`);
html = html.replace("</body>", () => `<script type="module">${js.replace(/<\/script/g, "<\\/script")}</script>\n</body>`);
writeFileSync(new URL("pizzart-demo.html", D), html);
console.log("pizzart-demo.html", (html.length / 1048576).toFixed(1) + " MB");
