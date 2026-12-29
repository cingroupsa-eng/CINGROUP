import { defineConfig } from "vite";
import { renderPage, renderHead } from "./src/render.ts";
// @ts-expect-error módulo JS sin tipos
import { writePizzas } from "./scripts/pizzas.mjs";

export default defineConfig({
  base: "./",
  build: { target: "es2022", assetsInlineLimit: 0, modulePreload: false },
  plugins: [{
    name: "pizzart-prerender",
    // El HTML completo de la carta se genera en build: SEO, primera carga rápida y lectura sin JS.
    buildStart() { writePizzas(); },
    transformIndexHtml: { order: "pre", handler: (html) => html.replace("<!--head-->", renderHead()).replace("<!--page-->", renderPage()) },
  }],
});
