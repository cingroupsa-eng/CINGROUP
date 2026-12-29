import { PRODUCTS, PRICE_NOTE, byId, type Product } from "./menu.ts";
import { MODES, ZONES, addLine, buildMessage, count, defaults, describe, emptyOrder, gs, missing, sanitize, setQty, titleOf, total, unitPrice, waLink, type Field, type Line, type Mode, type Selection, type Zone } from "./cart.ts";
import { esc, icon, pic, price, wa } from "./render.ts";
import { flyToCart, initMotion } from "./motion.ts";
import { EXTRA_TOP, pizzaSVG } from "./pizza.ts";

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

/* Versión de un solo archivo: cada imagen viaja una sola vez (data-src-id); acá se completan las repetidas
   y las pizzas ilustradas, que el propio código dibuja. En la versión por archivos esto no hace nada. */
const known = new Map<string, string>();
$$<HTMLImageElement>("img[data-src-id][src]").forEach((i) => known.set(i.dataset.srcId!, i.src));
const single = known.size > 0;
const pzSrc = (id: string) => {
  const k = `img/pz/${id}.svg`;
  if (!known.has(k)) known.set(k, "data:image/svg+xml," + encodeURIComponent(pizzaSVG(id, byId.get(id)!.tops!)));
  return known.get(k)!;
};
if (single) {
  $$<HTMLImageElement>("img[data-src-id]:not([src])").forEach((i) => (i.src = known.get(i.dataset.srcId!)!));
  $$<HTMLImageElement>("img[data-pz]").forEach((i) => (i.src = pzSrc(i.dataset.pz!)));
}
const thumb = (p: Product) => {
  const h = pic(p).replace('loading="lazy"', "");
  return single ? h.replace(/src="([^"]+)"/, (_, k: string) => `src="${p.tops ? pzSrc(p.id) : known.get(k) ?? k}"`) : h;
};
/* La foto aparece con un fundido sobre su base; sin JS se ve directamente. */
$$<HTMLImageElement>(".pic img").forEach((i) => { if (!i.complete) { i.classList.add("wait"); const ok = () => i.classList.remove("wait"); i.addEventListener("load", ok, { once: true }); i.addEventListener("error", ok, { once: true }); } });

/* ── Estado ── */
const KEY = "pizzart-pedido-v1";
const form = emptyOrder();
let lines: Line[] = [];
try {
  const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  lines = sanitize(s.lines);
  if (s.zone in ZONES) form.zone = s.zone;
  if (s.mode in MODES) form.mode = s.mode;
  for (const k of ["name", "address", "ref", "notes"] as const) if (typeof s[k] === "string") form[k] = s[k].slice(0, 400);
} catch { /* almacenamiento no disponible: el pedido vive en memoria */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ lines, ...form })); } catch { /* idem */ }
}
function sync(pop = false) {
  save();
  const n = count(lines);
  $$(".count").forEach((b) => {
    b.hidden = !n; b.textContent = String(n);
    if (pop) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
  });
  $$(".top .bagb, .bar .bagb").forEach((b) => b.setAttribute("aria-label", n ? `Abrir pedido, ${n} ${n === 1 ? "producto" : "productos"}` : "Abrir pedido"));
  $$(".bl").forEach((b) => (b.textContent = n ? gs(total(lines)).slice(4) : "Pedido"));
  $$("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === form.mode)));
  const per = new Map<string, number>();
  lines.forEach((l) => per.set(l.id, (per.get(l.id) ?? 0) + l.qty));
  $$("[data-card]").forEach((c) => {
    const q = per.get(c.dataset.card!) ?? 0;
    c.classList.toggle("on", q > 0);
    const b = c.querySelector(".n"); if (b && q) b.textContent = String(q);
  });
}
let toastT = 0;
function toast(t: string) {
  const el = $(".toast"); el.textContent = t; el.classList.add("show");
  clearTimeout(toastT); toastT = window.setTimeout(() => el.classList.remove("show"), 1900);
}
function add(id: string, sel: Selection, qty = 1, from?: Element | null) {
  if (from) flyToCart(from);
  lines = addLine(lines, id, sel, qty); sync(true); toast(`${byId.get(id)!.name}: ¡adentro!`);
}
/** La modalidad se puede cambiar en cualquier momento; el carrito y los datos no se tocan. */
function setMode(m: Mode, say = true) {
  form.mode = m; sync(); if (say) toast(m === "retiro" ? "Pedido para retirar" : "Pedido con delivery");
}

/* ── Diálogos: <dialog> nativo + botón "atrás" del celular ── */
let current: HTMLDialogElement | null = null, ignorePop = 0;
function open(d: HTMLDialogElement) {
  if (current === d) return;
  if (current) current.close();
  else { try { history.pushState({ sheet: 1 }, ""); } catch { /* visores sin history */ } }
  current = d; document.documentElement.classList.add("locked"); d.showModal();
}
function close(fromPop = false) {
  if (!current) return;
  const d = current; current = null; d.close(); document.documentElement.classList.remove("locked");
  if (!fromPop && history.state?.sheet) { ignorePop++; history.back(); }
}
addEventListener("popstate", () => { if (ignorePop) ignorePop--; else close(true); });
$$<HTMLDialogElement>("dialog").forEach((d) => {
  d.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  d.addEventListener("click", (e) => { if (e.target === d) close(); });
});

/* ── Ficha de producto ── */
const dP = $<HTMLDialogElement>("#d-product");
let cur: Product, sel: Selection = {}, qty = 1, shown: string[] = [];
const extraTops = () => Object.entries(sel).filter(([g]) => cur.groups?.find((x) => x.id === g)?.type === "many").flatMap(([, ids]) => ids.map((i) => EXTRA_TOP[i]).filter(Boolean));
function paintPizza() {
  if (!cur.tops) return;
  const ex = extraTops(), fresh = ex.filter((t) => !shown.includes(t)); shown = ex;
  $(".live", dP).innerHTML = pizzaSVG(cur.id, cur.tops, fresh, ex);
}
const paintTotal = () => {
  $("output", dP).textContent = String(qty);
  $("[data-put]", dP).textContent = `Agregar ${gs(unitPrice(cur, sel) * qty).slice(4)}`;
};
function openProduct(id: string) {
  cur = byId.get(id)!; sel = defaults(cur); qty = 1; shown = [];
  const kind = cur.tops ? "" : cur.img ? "" : "txt";
  const ref = cur.tops ? "Ilustración según los ingredientes de la carta." : cur.real ? "Foto de la carta de PIZZART." : cur.img ? "Imagen de referencia." : "";
  dP.innerHTML = `<div class="phero ${kind}">${cur.tops ? `<div class="live" role="img" aria-label="Ilustración de ${esc(cur.name)}"></div>` : thumb(cur)}<button class="ib" data-close aria-label="Cerrar">${icon("x")}</button></div>
<div class="db pb"><h2 id="pt">${esc(cur.name)}</h2>${cur.desc ? `<p>${esc(cur.desc)}</p>` : ""}<p class="ref">${ref} ${PRICE_NOTE}</p>
${(cur.groups ?? []).map((g) => `<fieldset class="${g.type}"><legend>${g.label}</legend><div class="opts">${g.choices.map((ch) => `<label class="opt"><input type="${g.type === "one" ? "radio" : "checkbox"}" name="${g.id}" value="${ch.id}"${sel[g.id]?.includes(ch.id) ? " checked" : ""}><span>${esc(ch.label)}${ch.price ? ` <small>${g.mode === "add" ? "+" : ""}${gs(ch.price).slice(4)}</small>` : ""}</span></label>`).join("")}</div></fieldset>`).join("")}</div>
<div class="df"><div class="step"><button data-q="-1" aria-label="Menos">${icon("minus")}</button><output aria-live="polite">1</output><button data-q="1" aria-label="Más">${icon("plus")}</button></div><button class="btn gold" data-put></button></div>`;
  paintPizza(); paintTotal(); open(dP); $(".db", dP).scrollTop = 0;
}
dP.addEventListener("change", (e) => {
  const i = e.target as HTMLInputElement;
  sel[i.name] = $$<HTMLInputElement>(`input[name="${i.name}"]:checked`, dP).map((x) => x.value);
  if (i.type === "checkbox") paintPizza();
  paintTotal();
});

/* ── Pedido: paso 1 productos, paso 2 datos y envío ── */
const dC = $<HTMLDialogElement>("#d-cart");
let step: 1 | 2 = 1, tried = false, sent = false;
const ERR: Record<Field, string> = {
  mode: "Elegí si retirás o querés delivery.", zone: "Elegí la zona para saber a qué número escribir.",
  name: "Poné tu nombre.", address: "Poné la dirección de entrega.", ref: "Sumá una referencia para que te encuentren.",
};
const err = (k: Field) => `<p class="err" id="e-${k}" role="alert"></p>`;
const choice = (name: string, opts: [string, string, string][], now: string) => `<div class="opts">${opts.map(([v, l, sub]) => `<label class="opt"><input type="radio" name="${name}" value="${v}"${now === v ? " checked" : ""}><span>${l}<small>${sub}</small></span></label>`).join("")}</div>`;
const field = (k: "name" | "address" | "ref", label: string, auto: string, hint = "") => `<label class="fld"><span>${label}</span><input id="f-${k}" data-f="${k}" autocomplete="${auto}" maxlength="160" value="${esc(form[k])}" placeholder="${hint}" aria-describedby="e-${k}" enterkeyhint="next"></label>${err(k)}`;

function paintCart() {
  const y = dC.querySelector(".db")?.scrollTop ?? 0, was = dC.dataset.view, msgOpen = !!dC.querySelector<HTMLDetailsElement>("details")?.open;
  const x = `<button class="ib" data-close aria-label="Cerrar">${icon("x")}</button>`;
  if (!lines.length) {
    step = 1; dC.dataset.view = "0";
    dC.innerHTML = `<div class="dh"><h2 id="ct">Tu pedido</h2>${x}</div><div class="db"><div class="empty"><div class="live">${pizzaSVG("vacia", [])}</div><h3>Falta lo rico</h3><p>¿Pasás a buscar o te lo llevan? Elegí y armamos el pedido.</p><button class="btn gold" data-start="retiro">${icon("bagout")} Para retirar</button><button class="btn glass" data-start="delivery">${icon("moto")} Delivery</button></div></div>`;
    return;
  }
  dC.dataset.view = String(step);
  const n = count(lines), t = gs(total(lines));
  if (step === 1) {
    dC.innerHTML = `<div class="dh"><h2 id="ct">Tu pedido</h2>${x}</div><div class="db"><ul class="items">${lines.map((l) => {
      const p = byId.get(l.id)!, k = esc(l.key), u = unitPrice(p, l.sel);
      return `<li class="li"><div class="th">${thumb(p)}</div><div class="x"><h3>${esc(p.name)}</h3><ul>${describe(p, l.sel).map((d) => `<li>${esc(d)}</li>`).join("")}</ul><button class="rm" data-line="${k}" data-d="-99" aria-label="Eliminar ${esc(p.name)}">Eliminar</button></div>
<div class="r"><span class="price">${gs(u * l.qty).slice(4)}</span><div class="step"><button data-line="${k}" data-d="-1" aria-label="Quitar uno de ${esc(p.name)}">${icon("minus")}</button><output>${l.qty}</output><button data-line="${k}" data-d="1" aria-label="Sumar uno de ${esc(p.name)}">${icon("plus")}</button></div></div></li>`;
    }).join("")}</ul><p class="fine">${PRICE_NOTE}</p></div>
<div class="df c"><dl class="sums"><div><dt>Subtotal, ${n} ${n === 1 ? "producto" : "productos"}</dt><dd>${t}</dd></div>${form.mode === "delivery" ? "<div><dt>Envío</dt><dd>a confirmar</dd></div>" : ""}<div class="tot"><dt>Total estimado</dt><dd class="total">${t}</dd></div></dl><button class="btn gold" data-step="2">Continuar</button></div>`;
  } else {
    const del = form.mode === "delivery";
    dC.innerHTML = `<div class="dh"><button class="ib" data-step="1" aria-label="Volver a los productos">${icon("back")}</button><h2 id="ct">Tus datos</h2>${x}</div><div class="db">
${sent ? `<div class="sent" role="status"><b>Falta un paso: tocá enviar en WhatsApp</b><p>Tu pedido queda confirmado cuando PIZZART te responda. Lo dejamos guardado acá por si necesitás volver.</p><button class="rm" data-clear>Ya lo envié, vaciar pedido</button></div>` : ""}
<fieldset class="one"><legend>Modalidad</legend>${choice("mode", [["retiro", "Retiro", "Paso a buscar"], ["delivery", "Delivery", "Me lo llevan"]], form.mode)}${err("mode")}</fieldset>
<fieldset class="one"><legend>${del ? "Zona de entrega" : "¿Dónde retirás?"}</legend>${choice("zone", (Object.keys(ZONES) as Zone[]).map((z) => [z, ZONES[z].label, ZONES[z].display]), form.zone)}${err("zone")}</fieldset>
${field("name", "Tu nombre", "name")}
${del ? field("address", "Dirección", "street-address", "Calle, número, barrio") + field("ref", "Referencia", "off", "Portón, color de casa, esquina") : ""}
<label class="fld"><span>Observaciones <i>opcional</i></span><textarea id="f-notes" data-f="notes" maxlength="400" placeholder="Sin cebolla, bien cocida…">${esc(form.notes)}</textarea></label>
<div class="review"><h3>Revisá tu pedido</h3><ul>${lines.map((l) => { const p = byId.get(l.id)!; return `<li><span>${l.qty} × ${esc(titleOf(p))}<small>${esc(describe(p, l.sel).join(" · "))}</small></span><b>${gs(unitPrice(p, l.sel) * l.qty).slice(4)}</b></li>`; }).join("")}</ul>
<details class="msg"${msgOpen ? " open" : ""}><summary>Ver el mensaje que se envía</summary><pre></pre></details></div>
<p class="fine">${del ? "Cobertura, costo y tiempo de entrega los confirma PIZZART por WhatsApp." : "El punto y la hora de retiro los confirma PIZZART por WhatsApp."} El pedido queda confirmado cuando PIZZART te responde.</p></div>
<div class="df c"><dl class="sums"><div class="tot"><dt>Total estimado${del ? ", sin envío" : ""}</dt><dd class="total">${t}</dd></div></dl><a class="btn gold" id="send" target="_blank" rel="noopener">${wa} Enviar pedido</a></div>`;
    paintSend();
  }
  $(".db", dC).scrollTop = was === dC.dataset.view ? y : 0;
}
function paintSend() {
  const m = missing(form), text = buildMessage(lines, form);
  $(".msg pre", dC).textContent = text;
  $<HTMLAnchorElement>("#send", dC).href = m.length ? "#" : waLink(form.zone as Zone, text);
  (Object.keys(ERR) as Field[]).forEach((k) => {
    const e = dC.querySelector("#e-" + k), bad = tried && m.includes(k);
    if (e && e.textContent !== (bad ? ERR[k] : "")) e.textContent = bad ? ERR[k] : "";
    dC.querySelector("#f-" + k)?.setAttribute("aria-invalid", String(bad));
  });
}
dC.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.name === "zone") form.zone = t.value as Zone;
  else if (t.dataset.f) form[t.dataset.f as "name"] = t.value;
  else if (t.name === "mode") { setMode(t.value as Mode, false); paintCart(); $(`input[name="mode"][value="${t.value}"]`, dC).focus(); return; }
  save(); paintSend();
});

/* ── Búsqueda ── */
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const index = PRODUCTS.map((p) => [p, norm(`${p.section === "pizzas" ? "pizza " : ""}${p.name} ${p.desc ?? ""} ${p.section}`)] as const);
$<HTMLInputElement>("#q").addEventListener("input", (e) => {
  const words = norm((e.target as HTMLInputElement).value).split(/\s+/).filter(Boolean);
  const hits = words.length ? index.filter(([, t]) => words.every((w) => t.includes(w))).map(([p]) => p) : [];
  hits.sort((a, b) => +norm(b.name).includes(words[0]) - +norm(a.name).includes(words[0]));
  $(".biglinks").hidden = !!words.length;
  $("#results").innerHTML = !words.length ? "" : hits.length ? hits.slice(0, 30).map((p) => `<button class="res" data-open="${p.id}"><span class="th">${thumb(p)}</span><span class="t"><b>${esc(p.name)}</b><small>${esc((p.desc ?? "").slice(0, 70))}${(p.desc ?? "").length > 70 ? "…" : ""}</small></span>${price(p)}</button>`).join("") : `<p>No encontramos eso en la carta. Probá con un ingrediente, por ejemplo “bacon”.</p>`;
});

/* ── Clicks (delegados) ── */
document.addEventListener("click", (e) => {
  const t = (e.target as Element).closest<HTMLElement>("[data-add],[data-open],[data-dialog],[data-close],[data-q],[data-put],[data-line],[data-mode],[data-start],[data-step],[data-clear],#send,.biglinks a");
  if (!t) return;
  const d = t.dataset;
  if (d.add) {
    const p = byId.get(d.add)!;
    p.groups?.some((g) => g.required || g.id === "quesos") ? openProduct(p.id) : add(p.id, defaults(p), 1, t.closest("[data-card]")?.querySelector(".pic img"));
  } else if (d.open) openProduct(d.open);
  else if (d.dialog) { if (d.dialog === "cart") { step = 1; tried = false; sent = false; paintCart(); } open($<HTMLDialogElement>("#d-" + d.dialog)); }
  else if ("close" in d) close();
  else if (d.q) { qty = Math.min(20, Math.max(1, qty + +d.q)); paintTotal(); }
  else if ("put" in d) { add(cur.id, structuredClone(sel), qty, dP.querySelector(".phero img, .phero svg")); close(); }
  else if (d.line) {
    const l = lines.find((x) => x.key === d.line)!; lines = setQty(lines, l.key, l.qty + +d.d!); sync(); paintCart();
    ($(`[data-line="${CSS.escape(d.line)}"][data-d="${d.d}"]`, dC) ?? $("[data-close]", dC)).focus();
  } else if (d.mode) { setMode(d.mode as Mode); }
  else if (d.step) { step = +d.step as 1 | 2; tried = false; paintCart(); $("#ct", dC).setAttribute("tabindex", "-1"); $("#ct", dC).focus({ preventScroll: true }); }
  else if ("clear" in d) { lines = []; sent = false; form.notes = ""; sync(); paintCart(); }
  else if (d.start && lines.length && !current) { // ya hay productos: retoma el pedido con la modalidad nueva
    setMode(d.start as Mode); step = 1; tried = false; sent = false; paintCart(); open(dC);
  } else if (d.start || t.matches(".biglinks a")) {
    e.preventDefault();
    if (d.start) setMode(d.start as Mode);
    const id = d.start ? "carta" : t.getAttribute("href")!.slice(1);
    if (!current) { document.getElementById(id)?.scrollIntoView(); return; }
    let done = false;
    const go = () => { if (done) return; done = true; document.getElementById(id)?.scrollIntoView({ behavior: "instant" }); };
    // saltar recién cuando history.back() terminó; si no, el navegador restauraría el scroll anterior
    addEventListener("popstate", () => requestAnimationFrame(go), { once: true });
    close(); setTimeout(go, 400);
  } else if (t.id === "send") {
    const m = missing(form);
    if (m.length) {
      e.preventDefault(); tried = true; paintSend();
      const f = $(m[0] === "mode" || m[0] === "zone" ? `input[name="${m[0]}"]` : "#f-" + m[0], dC); f.focus({ preventScroll: true }); f.closest("fieldset,.fld")!.scrollIntoView({ block: "center" });
    } else setTimeout(() => { sent = true; paintCart(); $(".db", dC).scrollTop = 0; }, 300);
  }
});

/* ── Morder la pizza ── */
const spin = $("#bite"), bites = $("#bites"), msgs = ["¡Ñam!", "Otra más.", "Sin miedo.", "Qué hambre.", "¿Convidás?", "Casi, casi.", "Un poquito más.", "Queda el borde.", "Última."];
let bn = 0;
const pep = $("#pep"), lazyPep = new IntersectionObserver(([en]) => { if (en.isIntersecting) { pep.setAttribute("href", pep.dataset.lazy!); lazyPep.disconnect(); } }, { rootMargin: "600px" });
lazyPep.observe(spin);
spin.addEventListener("click", (e) => {
  if (bn >= 9) { bites.innerHTML = ""; bn = 0; $("#bitemsg").textContent = "Salió otra del horno."; return; }
  const r = spin.getBoundingClientRect(), size = spin.offsetWidth, m = new DOMMatrix(getComputedStyle(spin).transform);
  let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
  if (!e.detail) { const a = bn * 0.7 + 3; x = Math.cos(a) * size * .45; y = Math.sin(a) * size * .45; } // teclado
  const a = -Math.atan2(m.b, m.a), k = 1000 / size;
  const px = 500 + (x * Math.cos(a) - y * Math.sin(a)) * k, py = 500 + (x * Math.sin(a) + y * Math.cos(a)) * k;
  const out = Math.atan2(py - 500, px - 500);
  bites.insertAdjacentHTML("beforeend", `<g class="bitec">${[-1, 0, 1].map((i) => `<circle cx="${px + Math.cos(out + 1.57) * i * 74 + Math.cos(out) * (i ? 26 : 0)}" cy="${py + Math.sin(out + 1.57) * i * 74 + Math.sin(out) * (i ? 26 : 0)}" r="66"/>`).join("")}</g>`);
  $("#bitemsg").textContent = msgs[bn++ % msgs.length];
});

/* ── Categoría activa: la píldora se desliza ── */
const chips = $$<HTMLAnchorElement>(".chips a"), strip = $(".chips div"), pill = $(".pill");
const mark = (id: string) => chips.forEach((c) => {
  const on = c.hash === "#" + id; on ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current");
  if (!on) return;
  pill.style.cssText = `width:${c.offsetWidth}px;transform:translateX(${c.offsetLeft}px)`;
  strip.scrollTo({ left: c.offsetLeft - strip.clientWidth / 2 + c.offsetWidth / 2, behavior: "smooth" });
});
const spy = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) mark(en.target.id === "clasicas" ? "pizzas" : en.target.id || "entradas");
}), { rootMargin: "-35% 0px -60% 0px" });
$$(".carta section").forEach((s) => spy.observe(s));
document.fonts?.ready.then(() => mark("pizzas"));

sync();
initMotion();
