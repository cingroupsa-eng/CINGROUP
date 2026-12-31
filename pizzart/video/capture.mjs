/**
 * Rodaje: maneja la web real (site/ congelado) y la fotografía cuadro a cuadro a 30 fps.
 * El tiempo es virtual: reloj de Playwright para JS/GSAP y currentTime para CSS, así cada plano sale fluido y nítido.
 * Uso: OUT=<carpeta> node capture.mjs <clip...>   Deja clips/<clip>/NNNN.jpg y clips/<clip>.json (cursor y toques).
 */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = process.env.OUT, URL_ = process.env.SITE ?? "http://127.0.0.1:4180/", FPS = 30, TEST = process.env.TEST;
const DESK = { viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true };
const size = (t) => `#d-product .opt:has-text("${t}")`;
const click = (t, sel, move = 0.5) => ({ t, sel, move }), go = (t, sel, off = 0, k = 0.1, box) => ({ t, scroll: sel, off, k, box }), type = (t, text) => ({ t, type: text });
const pz = '[data-card="pizza-pizzart"]';
const CART = { lines: [{ key: "x", id: "pizza-pizzart", sel: { tamano: ["grande"], vegetales: ["rucula"] }, qty: 1 }, { key: "y", id: "postres-brownie-helado", sel: {}, qty: 1 }] };
const order = (mob) => [click(0.75, `.vip ${pz} .add`), click(1.75, size("Grande")), go(2.15, size("Rúcula"), mob ? 470 : 230, 0.14, "#d-product .db"), click(2.95, size("Rúcula")), click(3.5, size("Aceitunas"), 0.35),
  click(4.2, '#d-product [data-q="1"]', 0.45), click(5, "[data-put]", 0.5), click(6.3, mob ? '.bar [data-dialog="cart"]' : '.top [data-dialog="cart"]', 0.55)];
const checkout = (mode, zone, extra) => [click(0.9, `.hero [data-start="${mode}"]`), click(1.9, '#d-cart [data-step="2"]'), click(2.7, `#d-cart .opt:has-text("${zone}")`), click(3.15, "#f-name", 0.3), type(3.25, "Ana"), ...extra, click(6.2, "#send", 0.5)];
const CLIPS = {
  "d-hero": { ctx: DESK, sec: 8, cold: true, act: [{ t: 2.5, hover: '.hero [data-start="retiro"]', move: 0.8 }, { t: 3.7, hover: '.hero [data-start="delivery"]', move: 0.5 }, go(5.1, ".collage", 150, 0.075)] },
  "d-order": { ctx: DESK, sec: 8.6, at: "#pizzas", nudge: 60, act: order(false) },
  "m-hero": { ctx: PHONE, sec: 8, cold: true, act: [go(4.2, ".collage", 90, 0.075)] },
  "m-order": { ctx: PHONE, sec: 8.6, at: ".vip .rail", off: 120, act: order(true) },
  "m-tour": { ctx: PHONE, sec: 9, act: [go(0.7, ".collage", 110, 0.09), click(2.1, ".c-burgers", 0.4), go(3.5, '[data-card="burgers-classic-burger"]', 170, 0.1), click(4.8, '[data-card="burgers-classic-burger"] .add', 0.4), click(5.8, size("Double"), 0.4), click(6.6, "[data-put]", 0.4), click(7.7, '.bar [data-dialog="cart"]', 0.4)] },
  "m-retiro": { ctx: PHONE, sec: 8, store: CART, act: checkout("retiro", "PCC", [go(4.5, ".review", 330, 0.12, "#d-cart .db")]) },
  "m-delivery": { ctx: PHONE, sec: 8, store: CART, act: checkout("delivery", "Ciudad del Este", [go(3.4, "#f-name", 150, 0.2, "#d-cart .db"), click(3.95, "#f-address", 0.3), type(4, "Calle Ejemplo 123"), click(4.7, "#f-ref", 0.25), type(4.75, "Portón negro"), go(5.3, ".review", 330, 0.16, "#d-cart .db")]) },
};
const SECS = ["pizzas", "burgers", "texmex", "entradas", "salads", "sandwiches", "specials", "postres", "bebidas"];

const INIT = () => {
  history.scrollRestoration = "manual";
  const seen = new WeakSet(), live = new Map();
  const to = (el, x, y, k = 0.12) => live.set(el, { x, y, k });
  const root = () => document.scrollingElement;
  Element.prototype.scrollTo = function (o) { to(this, o.left ?? this.scrollLeft, o.top ?? this.scrollTop, 0.2); };
  Element.prototype.scrollIntoView = function () { const m = parseFloat(getComputedStyle(this).scrollMarginTop) || 0, p = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; to(root(), 0, this.getBoundingClientRect().top + scrollY - m - p, 0.2); };
  window.__scroll = (sel, off, k, box) => { const e = document.querySelector(sel), b = box ? document.querySelector(box) : root(); const t = e.getBoundingClientRect().top + b.scrollTop - (box ? 0 : 0) - off; to(b, b.scrollLeft, Math.max(0, Math.min(t, b.scrollHeight - b.clientHeight)), k); };
  window.__step = (ms) => {
    for (const [el, s] of live) {
      const f = (a, b) => { const d = (b - a) * s.k; return Math.abs(b - a) < 0.6 ? b : a + (Math.abs(d) < 0.5 ? Math.sign(d) * 0.5 : d); };
      s.cx = f(s.cx ?? el.scrollLeft, s.x); s.cy = f(s.cy ?? el.scrollTop, s.y);
      if (el === root()) window.scrollTo({ left: s.cx, top: s.cy, behavior: "instant" }); else { el.scrollLeft = s.cx; el.scrollTop = s.cy; }
      if (s.cx === s.x && s.cy === s.y) live.delete(el);
    }
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue;
      if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; }
      const end = a.effect.getComputedTiming().endTime, n = +a.currentTime + ms;
      if (n >= end) a.finish(); else a.currentTime = n;
    }
  };
};
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

async function open(b, ctx, store) {
  const c = await b.newContext(ctx), p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERROR", e.message)); p.setDefaultTimeout(8000);
  await c.route(/wa\.me|whatsapp/, (r) => r.abort());
  await p.addInitScript(INIT); if (store) await p.addInitScript((s) => localStorage.setItem("pizzart-pedido-v1", s), JSON.stringify(store));
  const cdp = await c.newCDPSession(p); await cdp.send("Animation.enable"); await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
  await p.clock.install({ time: 0 }); await p.goto(URL_);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; return document.fonts.ready.then(() => 0); });
  await p.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = "eager"; return i.decode().catch(() => 0); })).then(() => 0));
  const step = async (ms = 1000 / FPS) => { await p.clock.runFor(Math.round(ms)); await p.evaluate((m) => window.__step(m), ms); };
  return { p, c, step };
}
const settle = async (o, n = 45) => { for (let i = 0; i < n; i++) await o.step(66); };

async function film(b, name) {
  const k = CLIPS[name], o = await open(b, k.ctx, k.store), { p, step } = o, dir = `${OUT}/clips/${name}`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  if (!k.cold) {
    await settle(o);
    if (k.at) { await p.evaluate(([s, off, n]) => { const e = document.querySelector(s); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - off + n, behavior: "instant" }); }, [k.at, k.off ?? 0, k.nudge ?? 0]); await p.waitForTimeout(200); await settle(o); }
  }
  const { width: W, height: H } = k.ctx.viewport, N = Math.round(k.sec * FPS), cur = [], taps = [];
  let x = W * 0.72, y = H * 0.62, from = null, typing = [];
  await p.mouse.move(x, y); const todo = k.act.map((a) => ({ ...a }));
  for (let f = 0; f < N; f++) {
    const t = f / FPS;
    for (const a of todo) {
      if (a.done) continue; const sel = a.sel ?? a.hover;
      if (sel && t >= a.t - a.move) {
        from ??= [x, y];
        const q = await p.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect() ?? null; return r && [r.x + r.width / 2, r.y + r.height / 2]; }, sel.includes(":has-text") ? "x-none" : sel) ?? (await p.locator(sel).first().boundingBox().then((r) => [r.x + r.width / 2, r.y + r.height / 2]));
        const u = ease(Math.min(1, (t - a.t + a.move) / a.move)); x = from[0] + (q[0] - from[0]) * u; y = from[1] + (q[1] - from[1]) * u;
        await p.mouse.move(x, y);
        if (t >= a.t) { a.done = true; from = null; if (a.sel) { await p.mouse.down(); await p.mouse.up(); taps.push(f); } }
        break;
      } else if (a.scroll && t >= a.t) { a.done = true; await p.evaluate(([s, off, kk, bx]) => window.__scroll(s, off, kk, bx), [a.scroll, a.off, a.k, a.box]).catch(async () => { // selectores con texto
          const h = await p.locator(a.scroll).first().elementHandle(); await h.evaluate((e, [off, kk, bx]) => { e.id ||= "tmp-t"; window.__scroll("#" + e.id, off, kk, bx); }, [a.off, a.k, a.box]); }); }
      else if (a.type && t >= a.t) { a.done = true; typing.push(...a.type); }
    }
    for (let i = 0; i < 1 && typing.length; i++) await p.keyboard.type(typing.shift());
    await step(); cur.push([+(x / W).toFixed(4), +(y / H).toFixed(4)]);
    if (!TEST || f % +TEST === 0) await p.screenshot({ path: `${dir}/${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 93 });
  }
  if (name === "m-delivery") { await p.evaluate(() => (document.querySelector("#d-cart details").open = true)); await p.locator(".msg pre").screenshot({ path: `${OUT}/clips/mensaje.png` }); writeFileSync(`${OUT}/clips/mensaje.txt`, await p.locator(".msg pre").textContent()); }
  writeFileSync(`${OUT}/clips/${name}.json`, JSON.stringify({ n: N, w: W, h: H, cur, taps })); console.log(name, N, "cuadros, toques", taps.join()); await o.c.close();
}
async function stills(b, mob) {
  mkdirSync(`${OUT}/stills`, { recursive: true }); const o = await open(b, mob ? PHONE : DESK); await settle(o);
  for (const s of SECS) {
    await o.p.evaluate((i) => document.getElementById(i).scrollIntoView(), s); await settle(o, 70); await o.p.waitForTimeout(150); await settle(o, 30);
    await o.p.screenshot({ path: `${OUT}/stills/${mob ? "m" : "d"}-${s}.jpg`, type: "jpeg", quality: 93 });
  }
  await o.c.close(); console.log("fijas", mob ? "móvil" : "escritorio");
}
const b = await chromium.launch();
await Promise.all(process.argv.slice(2).map((n) => (n === "fijas-d" ? stills(b, false) : n === "fijas-m" ? stills(b, true) : film(b, n)))); await b.close();
