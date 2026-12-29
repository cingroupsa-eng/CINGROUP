// dist/ → dist/pizzart-demo.html: un solo archivo autocontenido para mostrar la demo sin publicarla.
import { readFileSync, writeFileSync } from "node:fs";
const D = new URL("../dist/", import.meta.url), rd = (p, e) => readFileSync(new URL(p, D), e);
const mime = { webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", jpg: "image/jpeg" };
const uri = (p) => `data:${mime[p.split(".").pop()]};base64,${rd(p, "base64")}`;
let html = rd("index.html", "utf8");
html = html.replace(/<link rel="preload"[^>]*>\n?/g, "").replace(/<meta property="og:image"[^>]*>\n?/, "");
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, p) => {
  const dir = p.replace(/[^/]+$/, "");
  return `<style>${rd(p, "utf8").replace(/url\(["']?(?:\.\/)?([^)"']+\.woff2)["']?\)/g, (_, f) => `url(${uri(dir + f)})`).replace(/,\s*url\([^)]+\.woff\)\s*format\([^)]+\)/g, "")}</style>`;
});
let js = "";
html = html.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>\n?/g, (_, p) => ((js += rd(p, "utf8")), ""));
html = html.replace(/<img([^>]*?) src="(img\/[^"]+)"/g, (_, a, p) => `<img${a} data-src-id="${p}" src="${uri(p)}"`)
  .replace(/href="((?:img\/)?[\w-]+\.(?:webp|svg))"/g, (_, p) => `href="${uri(p)}"`);
html = html.replace("</body>", () => `<script type="module">${js.replace(/<\/script/g, "<\\/script")}</script>\n</body>`);
writeFileSync(new URL("pizzart-demo.html", D), html);
console.log("pizzart-demo.html", (html.length / 1048576).toFixed(1) + " MB");
