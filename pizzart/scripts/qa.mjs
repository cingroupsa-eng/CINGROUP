// QA en navegador real. Requiere `npm run build` y `npm run preview -- --port 4173`, más Playwright instalado.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { PRODUCTS } from "../src/menu.ts";
const { chromium } = createRequire(import.meta.url)("playwright");
const URL_ = process.argv[2] ?? "http://localhost:4173/";
mkdirSync("qa", { recursive: true });
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, x = "") => { if (!v) bad++; if (!v || process.env.V) console.log(v ? "ok  " : "FALLA", n, x); };
const widths = [[360, 740], [375, 667], [390, 844], [393, 852], [430, 932], [820, 1180], [1024, 768], [1440, 900]];
await Promise.all(widths.map(async ([w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }), errs = [], L = (n) => `${w}px ${n}`;
  p.setDefaultTimeout(12000); p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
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
  const hid = () => [...document.querySelectorAll(".card,.cat,.zone,.ticket,.ttl .ln > span")].filter((e) => !e.closest("dialog") && (+getComputedStyle(e).opacity < 1 || (e.matches("span") && e.getBoundingClientRect().top > e.parentElement.getBoundingClientRect().bottom - 5))).length === 0;
  await p.waitForFunction(hid, null, { timeout: 8000 }).catch(() => {});
  ok(L("todo lo recorrido quedó visible"), ...(await p.evaluate(() => { const o = [...document.querySelectorAll(".card,.cat,.zone,.ticket,.ttl .ln > span")].filter((e) => !e.closest("dialog") && (+getComputedStyle(e).opacity < 1 || (e.matches("span") && e.getBoundingClientRect().top > e.parentElement.getBoundingClientRect().bottom - 5))); return [!o.length, o.length + " " + (o[0]?.textContent ?? "").slice(0, 40)]; })));
  // carta completa: cada producto con su nombre, descripción y todos sus precios
  const shown = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("main [data-card]")].map((e) => [e.dataset.card, e.textContent])));
  const miss = PRODUCTS.filter((q) => { const t = shown[q.id]; const sizes = q.groups?.find((g) => g.mode === "size"); const ps = sizes ? sizes.choices.map((c) => c.price) : [q.price]; return !t || !t.includes(q.name) || (q.desc && q.section !== "bebidas" && !t.includes(q.desc)) || ps.some((n) => n && !t.includes(`${n}.000`)); });
  ok(L(`${PRODUCTS.length} productos con sus precios`), !miss.length, miss.map((q) => q.id).join("|"));
  ok(L("ningún precio queda debajo del botón +"), ...(await p.evaluate(() => { const o = [...document.querySelectorAll(".buy")].filter((e) => { const r = document.createRange(); r.selectNodeContents(e.querySelector(".price")); return r.getBoundingClientRect().right > e.querySelector(".add").getBoundingClientRect().left + 1; }).map((e) => e.closest(".card").dataset.card); return [!o.length, o.join("|")]; })));
  // flujo delivery
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
  ok(L("los dos botones de pedido se ven sin desplazar"), ...(await p.evaluate(() => { const bar = document.querySelector(".bar"), lim = bar.offsetHeight ? bar.getBoundingClientRect().top : innerHeight; const y = [...document.querySelectorAll(".hero [data-start]")].map((e) => e.getBoundingClientRect()); return [y.length === 2 && y.every((q) => q.bottom <= lim && q.top > 60), y.map((q) => q.bottom) + " / " + lim]; })));
  await p.click('.hero [data-start="delivery"]'); await p.waitForTimeout(700);
  ok(L("modalidad guardada y lleva a la carta"), await p.evaluate(() => document.querySelector('.top [data-mode="delivery"]').getAttribute("aria-pressed") === "true" && scrollY > 200));
  await p.click('[data-card="pizza-margherita"] .add'); await p.click('#d-product label:has-text("Grande")'); await p.click('#d-product label:has-text("Bacon")');
  await p.click('#d-product [data-q="1"]'); ok(L("ficha calcula total"), (await p.textContent("[data-put]")).includes("164.000"));
  await p.screenshot({ path: `qa/ficha-${w}.png` }); await p.click("[data-put]"); await p.waitForTimeout(150);
  await p.click('[data-card="bebidas-cafe"] .add');
  ok(L("contador"), (await p.textContent(".top .count")) === "3");
  await p.evaluate(() => [...document.querySelectorAll('[data-dialog="cart"]')].find((e) => e.offsetParent || getComputedStyle(e).position === "fixed").click());
  ok(L("total del pedido"), (await p.textContent("#d-cart .total")) === "Gs. 177.000");
  await p.click('#d-cart [data-step="2"]'); await p.click("#send"); ok(L("delivery exige zona, nombre, dirección y referencia"), (await p.locator("#d-cart .err:not(:empty)").count()) === 4);
  await p.click('#d-cart label:has-text("PCC")'); await p.fill("#f-name", "Prueba"); await p.fill("#f-address", "Av. Prueba 123"); await p.fill("#f-ref", "Portón negro"); await p.fill("#f-notes", "Tocar timbre & avisar");
  const wa = async () => new URL(await p.getAttribute("#send", "href"), "x:/" + (await p.locator(".err:not(:empty)").allTextContents()).join());
  let u = await wa(), t = u.searchParams.get("text") ?? u.href;
  ok(L("WhatsApp delivery PCC"), u.origin + u.pathname === "https://wa.me/595983780525" && ["*Modalidad:* Delivery", "*Zona:* PCC", "*Nombre:* Prueba", "*Dirección:* Av. Prueba 123", "*Referencia:* Portón negro", "2 × Pizza Margherita: Gs. 164.000 (Gs. 82.000 c/u)", "– Grande", "Bacon", "1 × Café: Gs. 13.000", "*Total estimado:* Gs. 177.000", "Tocar timbre & avisar"].every((x) => t.includes(x)), t);
  await p.click('#d-cart label:has-text("Retiro")'); await p.click('#d-cart label:has-text("Ciudad del Este")'); u = await wa(); t = u.searchParams.get("text");
  ok(L("cambiar a retiro conserva pedido y no manda dirección"), u.pathname === "/595983213010" && t.includes("*Modalidad:* Retiro en el local") && t.includes("Gs. 177.000") && !t.includes("Av. Prueba") && (await p.locator("#f-address").count()) === 0);
  await p.screenshot({ path: `qa/pedido-${w}.png` });
  const [pop] = await Promise.all([p.context().waitForEvent("page"), p.click("#send")]); ok(L("abre WhatsApp"), !!pop); await pop.close(); await p.waitForTimeout(500);
  ok(L("avisa que falta la confirmación"), (await p.textContent(".sent")).includes("queda confirmado cuando PIZZART te responda"));
  await p.click('#d-cart [data-step="1"]');
  await p.click('#d-cart [aria-label^="Sumar uno de Café"]'); ok(L("sumar"), (await p.textContent("#d-cart .total")) === "Gs. 190.000");
  await p.click('#d-cart .rm >> nth=0'); ok(L("eliminar"), (await p.textContent("#d-cart .total")) === "Gs. 26.000");
  await p.goBack(); await p.waitForTimeout(100); ok(L("atrás cierra el pedido"), !(await p.evaluate(() => document.querySelector("dialog[open]"))) && p.url().startsWith(URL_));
  await p.reload(); ok(L("persiste al recargar"), (await p.textContent(".top .count")) === "2" && (await p.getAttribute('.top [data-mode="retiro"]', "aria-pressed")) === "true");
  await p.click('.top [data-dialog="menu"]'); await p.fill("#q", "rucula"); ok(L("búsqueda sin acentos"), (await p.locator(".res").count()) >= 3);
  await p.fill("#q", ""); await p.click('.biglinks a[href="#postres"]'); await p.waitForTimeout(900);
  ok(L("menú lleva a la sección"), ...(await p.evaluate(() => { const t = document.querySelector("#postres").getBoundingClientRect().top; return [t > -5 && t < 160, t]; })));
  if (w >= 1000) { // VIP en horizontal: con teclado se llega a la última
    const last = p.locator(".vip .card h4 button").last(); await p.locator(".vip .card .add").nth(-2).focus(); await p.keyboard.press("Tab"); await p.waitForTimeout(900);
    const bb = await last.boundingBox(); ok(L("VIP: el teclado llega a la última"), bb && bb.x >= 0 && bb.x + bb.width <= w + 1, JSON.stringify(bb)); await p.screenshot({ path: `qa/vip-${w}.png` });
  }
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
ok("archivo único: funciona sin red", !req.length && (await one.textContent("#d-cart .total")) === "Gs. 60.000" && (await one.evaluate(() => document.querySelector("#d-cart .th img").naturalWidth > 0)), req.join("|"));
// movimiento reducido y HTML sin JS
const r = await b.newPage({ reducedMotion: "reduce" }); await r.goto(URL_);
ok("reduced-motion sin animaciones", await r.evaluate(() => document.getAnimations().length === 0));
const nj = await (await b.newContext({ javaScriptEnabled: false })).newPage(); await nj.goto(URL_); ok("carta legible sin JS", (await nj.locator(".card h4").count()) >= 99);
await b.close(); console.log(bad ? `${bad} fallas` : `QA completo: ${widths.length} anchos, 0 fallas`); process.exit(bad ? 1 : 0);
