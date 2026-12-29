// QA en navegador real. Requiere `npm run build` y `npm run preview -- --port 4173`, más Playwright instalado.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const URL_ = process.argv[2] ?? "http://localhost:4173/";
mkdirSync("qa", { recursive: true });
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, x = "") => { if (!v) bad++; if (!v || process.env.V) console.log(v ? "ok  " : "FALLA", n, x); };
const widths = [[360, 740], [375, 667], [390, 844], [393, 852], [430, 932], [820, 1180], [1024, 768], [1440, 900]];
await Promise.all(widths.map(async ([w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }), errs = [], L = (n) => `${w}px ${n}`;
  p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto(URL_); await p.waitForTimeout(1300);
  await p.screenshot({ path: `qa/hero-${w}.png` });
  ok(L("sin scroll horizontal"), await p.evaluate(() => { scrollTo(500, 0); const r = scrollX === 0 && document.documentElement.scrollWidth <= innerWidth; scrollTo(0, 0); return r; }));
  ok(L("titulares y textos dentro de pantalla"), ...(await p.evaluate(() => {
    const out = [...document.querySelectorAll("h1 span, h2, h3, h4, .card p, .price, .btn, .tel, .cat strong, .lead")].filter((e) => {
      if (e.closest(".rail, dialog")) return false; const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect();
      return q.width && (q.right > innerWidth + 1 || q.left < -1);
    }).map((e) => e.textContent.slice(0, 30)); return [!out.length, out.join("|")];
  })));
  ok(L("nombres dentro de su bloque"), ...(await p.evaluate(() => {
    const out = [...document.querySelectorAll(".card h4, .cat strong, .card .buy")].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right > e.closest(".card, .cat").getBoundingClientRect().right + 2; }).map((e) => e.textContent.slice(0, 30)); return [!out.length, out.join("|")];
  })));
  ok(L("áreas táctiles ≥ 44px"), ...(await p.evaluate(() => { const o = [...document.querySelectorAll(".add, .ib, .btn, .chips a, .bar > *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map((e) => e.className + e.textContent); return [!o.length, o.slice(0, 5).join("|")]; })));
  // imágenes: recorrer para disparar lazy
  await p.evaluate(async () => { document.documentElement.style.scrollBehavior = "auto"; for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
  ok(L("todas las imágenes cargan"), ...(await p.evaluate(async () => { // eager: incluye las diferidas dentro de carruseles
    const o = []; await Promise.all([...document.images].map((i) => { i.loading = "eager"; return i.decode().catch(() => o.push(i.src)); })); return [!o.length, o.join("|")]; })));
  // flujo
  await p.click('[data-card="pizza-margherita"] .add'); await p.click('#d-product label:has-text("Grande")'); await p.click('#d-product label:has-text("Bacon")');
  await p.click('#d-product [data-q="1"]'); ok(L("ficha calcula total"), (await p.textContent("[data-put]")).includes("164.000"));
  await p.screenshot({ path: `qa/ficha-${w}.png` }); await p.click("[data-put]"); await p.waitForTimeout(150);
  await p.click('[data-card="bebidas-cafe"] .add');
  ok(L("contador"), (await p.textContent(".top .count")) === "3");
  await p.evaluate(() => [...document.querySelectorAll('[data-dialog="cart"]')].find((e) => e.offsetParent || getComputedStyle(e).position === "fixed").click());
  ok(L("total del pedido"), (await p.textContent(".sum b")) === "Gs. 177.000");
  await p.click("#send"); ok(L("valida zona y nombre"), (await p.locator(".err:not(:empty)").count()) === 2);
  await p.click('#d-cart label:has-text("PCC")'); await p.fill("#f-name", "Prueba"); await p.fill("#f-notes", "Tocar timbre");
  let href = await p.getAttribute("#send", "href"); ok(L("WhatsApp PCC"), href.startsWith("https://wa.me/595983780525?text=") && decodeURIComponent(href).includes("2 × Pizza Margherita"));
  await p.click('#d-cart label:has-text("Ciudad del Este")'); href = await p.getAttribute("#send", "href"); ok(L("WhatsApp CDE"), href.startsWith("https://wa.me/595983213010?text=") && href.includes("Zona%3A%20CDE"));
  await p.screenshot({ path: `qa/pedido-${w}.png` });
  const [pop] = await Promise.all([p.context().waitForEvent("page"), p.click("#send")]); ok(L("abre WhatsApp"), !!pop); await pop.close();
  await p.click('#d-cart [aria-label^="Sumar uno de Café"]'); ok(L("sumar"), (await p.textContent(".sum b")) === "Gs. 190.000");
  await p.click('#d-cart .rm >> nth=0'); ok(L("eliminar"), (await p.textContent(".sum b")) === "Gs. 26.000");
  await p.goBack(); await p.waitForTimeout(100); ok(L("atrás cierra el pedido"), !(await p.evaluate(() => document.querySelector("dialog[open]"))) && p.url().startsWith(URL_));
  await p.reload(); ok(L("persiste al recargar"), (await p.textContent(".top .count")) === "2");
  await p.click('.top [data-dialog="menu"]'); await p.fill("#q", "rucula"); ok(L("búsqueda sin acentos"), (await p.locator(".res").count()) >= 3);
  await p.fill("#q", ""); await p.click('.biglinks a[href="#postres"]'); await p.waitForTimeout(900);
  ok(L("menú lleva a la sección"), ...(await p.evaluate(() => { const t = document.querySelector("#postres").getBoundingClientRect().top; return [t > -5 && t < 160, t]; })));
  await p.keyboard.press("Tab"); ok(L("sin errores de consola"), !errs.length, errs.join("|"));
  await p.close();
}));
// métricas en red local, CPU x4 (gama media) y versión de un solo archivo
const m = await b.newPage({ viewport: { width: 390, height: 844 } }); const cdp = await m.context().newCDPSession(m); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await m.addInitScript(() => { window.__c = 0; window.__l = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__c += e.value; })).observe({ type: "layout-shift", buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__l = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true }); });
await m.goto(URL_); await m.waitForTimeout(2500);
const pf = await m.evaluate(() => ({ cls: +window.__c.toFixed(3), lcp: Math.round(window.__l), kb: Math.round(performance.getEntriesByType("resource").reduce((n, e) => n + e.transferSize, 0) / 1024) }));
console.log("métricas 390px, CPU x4:", JSON.stringify(pf)); ok("CLS < 0.1", pf.cls < 0.1);
const one = await b.newPage({ viewport: { width: 390, height: 844 } }), req = []; one.on("request", (q) => /^https?:/.test(q.url()) && req.push(q.url()));
await one.goto(new URL("../dist/pizzart-demo.html", import.meta.url).href); await one.click('[data-card="pizza-bacon"] .add'); await one.click("[data-put]"); await one.click('.bar [data-dialog="cart"]');
ok("archivo único: funciona sin red", !req.length && (await one.textContent(".sum b")) === "Gs. 60.000" && (await one.evaluate(() => document.querySelector("#d-cart .th img").naturalWidth > 0)), req.join("|"));
// movimiento reducido y HTML sin JS
const r = await b.newPage({ reducedMotion: "reduce" }); await r.goto(URL_);
ok("reduced-motion sin animaciones", await r.evaluate(() => document.getAnimations().length === 0));
const nj = await (await b.newContext({ javaScriptEnabled: false })).newPage(); await nj.goto(URL_); ok("carta legible sin JS", (await nj.locator(".card h4").count()) >= 99);
await b.close(); console.log(bad ? `${bad} fallas` : `QA completo: ${widths.length} anchos, 0 fallas`); process.exit(bad ? 1 : 0);
