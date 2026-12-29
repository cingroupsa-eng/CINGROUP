import { PRODUCTS, PRICE_NOTE, byId, type Product } from "./menu.ts";
import { ZONES, addLine, buildMessage, count, defaults, describe, gs, sanitize, setQty, total, unitPrice, waLink, type Line, type Selection, type Zone } from "./cart.ts";
import { esc, icon, pic, price, wa } from "./render.ts";
import { EXTRA_TOP, pizzaSVG } from "./pizza.ts";

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

/* En la versión de un solo archivo las imágenes ya viven en la página como data URI: se reutilizan. */
const known = new Map($$<HTMLImageElement>("[data-src-id]").map((i) => [i.dataset.srcId!, i.src]));
const thumb = (p: Product) => pic(p).replace(/src="([^"]+)"/, (_, s) => `src="${known.get(s) ?? s}"`).replace('loading="lazy"', "");

/* ── Estado ── */
const KEY = "pizzart-pedido-v1";
const form: { zone: Zone | ""; name: string; notes: string } = { zone: "", name: "", notes: "" };
let lines: Line[] = [];
try {
  const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  lines = sanitize(s.lines);
  if (s.zone in ZONES) form.zone = s.zone;
  if (typeof s.name === "string") form.name = s.name;
} catch { /* almacenamiento no disponible: el pedido vive en memoria */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ lines, zone: form.zone, name: form.name })); } catch { /* idem */ }
}
function sync(pop = false) {
  save();
  const n = count(lines);
  $$(".count").forEach((b) => {
    b.hidden = !n; b.textContent = String(n);
    if (pop) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
  });
  $$(".top .bagb, .bar .bagb").forEach((b) => b.setAttribute("aria-label", n ? `Abrir pedido, ${n} ${n === 1 ? "producto" : "productos"}` : "Abrir pedido"));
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
function add(id: string, sel: Selection, qty = 1) {
  lines = addLine(lines, id, sel, qty); sync(true); toast(`${byId.get(id)!.name}: ¡adentro!`);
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
<div class="df"><div class="step"><button data-q="-1" aria-label="Menos">${icon("minus")}</button><output aria-live="polite">1</output><button data-q="1" aria-label="Más">${icon("plus")}</button></div><button class="btn red" data-put></button></div>`;
  paintPizza(); paintTotal(); open(dP); $(".db", dP).scrollTop = 0;
}
dP.addEventListener("change", (e) => {
  const i = e.target as HTMLInputElement;
  sel[i.name] = $$<HTMLInputElement>(`input[name="${i.name}"]:checked`, dP).map((x) => x.value);
  if (i.type === "checkbox") paintPizza();
  paintTotal();
});

/* ── Pedido ── */
const dC = $<HTMLDialogElement>("#d-cart");
let tried = false;
const missing = () => ({ zone: !form.zone, name: !form.name.trim() });
function paintCart() {
  const top = dC.querySelector(".db")?.scrollTop ?? 0, msgOpen = !!dC.querySelector<HTMLDetailsElement>("details")?.open;
  const head = `<div class="dh"><h2 id="ct">Tu pedido</h2><button class="ib" data-close aria-label="Cerrar">${icon("x")}</button></div>`;
  if (!lines.length) {
    dC.innerHTML = head + `<div class="db"><div class="empty"><div class="live">${pizzaSVG("vacia", [])}</div><h3>Falta lo rico</h3><p>Tu pedido está vacío. Sumá algo de la carta y lo armamos acá.</p><button class="btn red" data-goto="carta">Ver la carta</button></div></div>`;
    return;
  }
  dC.innerHTML = head + `<div class="db"><ul>${lines.map((l) => {
    const p = byId.get(l.id)!, k = esc(l.key);
    return `<li class="li"><div class="th">${thumb(p)}</div><div class="x"><h3>${esc(p.name)}</h3><ul>${describe(p, l.sel).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
<div class="r"><div class="step"><button data-line="${k}" data-d="-1" aria-label="Quitar uno de ${esc(p.name)}">${icon("minus")}</button><output>${l.qty}</output><button data-line="${k}" data-d="1" aria-label="Sumar uno de ${esc(p.name)}">${icon("plus")}</button></div><span class="price">${gs(unitPrice(p, l.sel) * l.qty)}</span></div><button class="rm" data-line="${k}" data-d="-99" aria-label="Eliminar ${esc(p.name)}">Eliminar</button></div></li>`;
  }).join("")}</ul>
<fieldset class="one"><legend>Zona de entrega</legend><div class="opts">${(Object.keys(ZONES) as Zone[]).map((z) => `<label class="opt"><input type="radio" name="zone" value="${z}"${form.zone === z ? " checked" : ""}><span>${ZONES[z].label}<br><small>${ZONES[z].display}</small></span></label>`).join("")}</div><p class="err" id="e-zone" role="alert"></p></fieldset>
<label class="fld"><span>Tu nombre</span><input id="f-name" autocomplete="name" maxlength="60" value="${esc(form.name)}" aria-describedby="e-name"></label><p class="err" id="e-name" role="alert"></p>
<label class="fld"><span>Indicaciones</span><textarea id="f-notes" maxlength="400" placeholder="Dirección, referencia, sin cebolla…">${esc(form.notes)}</textarea></label>
<details class="msg"${msgOpen ? " open" : ""}><summary>Ver el mensaje que se envía</summary><pre></pre></details>
<p class="fine" style="margin-top:18px">${PRICE_NOTE} El envío no está incluido. PIZZART confirma disponibilidad, importe final y entrega por WhatsApp.</p></div>
<div class="df c"><div class="sum"><small>Total estimado</small><b>${gs(total(lines))}</b></div><a class="btn red" id="send" target="_blank" rel="noopener" aria-label="Enviar pedido por WhatsApp">${wa} Enviar</a></div>`;
  $(".db", dC).scrollTop = top; paintSend();
}
function paintSend() {
  const m = missing(), ok = !m.zone && !m.name, a = $<HTMLAnchorElement>("#send", dC);
  const text = buildMessage(lines, form.zone || "PCC", form.name || "…", form.notes);
  $(".msg pre", dC).textContent = form.zone ? text : text.replace("Zona: PCC.", "Zona: …");
  a.href = ok ? waLink(form.zone as Zone, text) : "#";
  $("#e-zone", dC).textContent = tried && m.zone ? "Elegí tu zona para saber a qué número escribir." : "";
  $("#e-name", dC).textContent = tried && m.name ? "Poné tu nombre para el pedido." : "";
}
dC.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.name === "zone") form.zone = t.value as Zone; else if (t.id === "f-name") form.name = t.value; else if (t.id === "f-notes") form.notes = t.value;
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
  const t = (e.target as Element).closest<HTMLElement>("[data-add],[data-open],[data-dialog],[data-close],[data-q],[data-put],[data-line],[data-goto],#send,.biglinks a");
  if (!t) return;
  const d = t.dataset;
  if (d.add) {
    const p = byId.get(d.add)!;
    p.groups?.some((g) => g.required || g.id === "quesos") ? openProduct(p.id) : add(p.id, defaults(p));
  } else if (d.open) openProduct(d.open);
  else if (d.dialog) { if (d.dialog === "cart") { tried = false; paintCart(); } open($<HTMLDialogElement>("#d-" + d.dialog)); }
  else if ("close" in d) close();
  else if (d.q) { qty = Math.min(20, Math.max(1, qty + +d.q)); paintTotal(); }
  else if ("put" in d) { add(cur.id, structuredClone(sel), qty); close(); }
  else if (d.line) {
    const l = lines.find((x) => x.key === d.line)!; lines = setQty(lines, l.key, l.qty + +d.d!); sync(); paintCart();
    ($(`[data-line="${CSS.escape(d.line)}"][data-d="${d.d}"]`, dC) ?? $("[data-close]", dC)).focus();
  } else if (d.goto || t.matches(".biglinks a")) {
    e.preventDefault();
    const id = d.goto ?? t.getAttribute("href")!.slice(1);
    let done = false;
    const go = () => { if (done) return; done = true; document.getElementById(id)?.scrollIntoView({ behavior: "instant" }); };
    // saltar recién cuando history.back() terminó; si no, el navegador restauraría el scroll anterior
    addEventListener("popstate", () => requestAnimationFrame(go), { once: true });
    close(); setTimeout(go, 400);
  } else if (t.id === "send") {
    const m = missing();
    if (m.zone || m.name) { e.preventDefault(); tried = true; paintSend(); const f = $(m.zone ? 'input[name="zone"]' : "#f-name", dC); f.focus(); f.scrollIntoView({ block: "center" }); }
    else toast("Abrimos WhatsApp. Falta que toques enviar.");
  }
});

/* ── Hero: morder la pizza ── */
const spin = $("#bite"), bites = $("#bites"), msgs = ["¡ñam!", "otra más", "sin miedo", "qué hambre", "¿convidás?", "ya fue la dieta", "casi, casi", "un poquito más"];
let bn = 0;
spin.addEventListener("click", (e) => {
  if (bn >= 9) { bites.innerHTML = ""; bn = 0; $("#bitemsg").textContent = "salió otra"; return; }
  const r = spin.getBoundingClientRect(), size = spin.offsetWidth, m = new DOMMatrix(getComputedStyle(spin).transform);
  let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
  if (!e.detail) { const a = bn * 0.7 + 3; x = Math.cos(a) * size * .45; y = Math.sin(a) * size * .45; } // teclado
  const a = -Math.atan2(m.b, m.a), k = 1000 / size;
  const px = 500 + (x * Math.cos(a) - y * Math.sin(a)) * k, py = 500 + (x * Math.sin(a) + y * Math.cos(a)) * k;
  const out = Math.atan2(py - 500, px - 500);
  bites.insertAdjacentHTML("beforeend", `<g class="bitec">${[-1, 0, 1].map((i) => `<circle cx="${px + Math.cos(out + 1.57) * i * 74 + Math.cos(out) * (i ? 26 : 0)}" cy="${py + Math.sin(out + 1.57) * i * 74 + Math.sin(out) * (i ? 26 : 0)}" r="66"/>`).join("")}</g>`);
  $("#bitemsg").textContent = msgs[bn++ % msgs.length];
});

/* ── Categoría activa ── */
const chips = $$<HTMLAnchorElement>(".chips a"), strip = $(".chips div");
const spy = new IntersectionObserver((es) => es.forEach((en) => {
  if (!en.isIntersecting) return;
  const id = (en.target as HTMLElement).id === "clasicas" ? "pizzas" : (en.target as HTMLElement).id || "entradas";
  chips.forEach((c) => {
    const on = c.hash === "#" + id; on ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current");
    if (on) strip.scrollTo({ left: c.offsetLeft - strip.clientWidth / 2 + c.offsetWidth / 2, behavior: "smooth" });
  });
}), { rootMargin: "-30% 0px -65% 0px" });
$$(".carta section").forEach((s) => spy.observe(s));

sync();
