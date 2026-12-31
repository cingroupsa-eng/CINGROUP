/* PIZZART — A new way to order. 50 s a 30 fps. Una sola línea de tiempo; render.mjs pide cada instante con seek(t).
   Todo lo que aparece dentro de las pantallas es la web real, filmada por capture.mjs. */
import { LOGO_PATH, LOGO_VIEWBOX } from "/logo.js";
const V = new URLSearchParams(location.search).has("v"), W = V ? 1080 : 1920, H = V ? 1920 : 1080;
document.documentElement.classList.toggle("v", V);
const stage = document.getElementById("stage"), tl = gsap.timeline({ paused: true });
const h = (html, to = stage) => { const d = document.createElement("div"); d.innerHTML = html.trim(); const e = d.firstChild; to.append(e); return e; };
const D = (a, b) => (V ? b : a); // valor horizontal / vertical
const lines = (s) => s.split("|").map((x) => `<span class="l"><span>${x}</span></span>`).join("");
const text = (sc, s, css, cls = "") => { const e = h(`<div class="t ${cls}" style="${css}">${lines(s)}</div>`, sc); // en vertical, ningún titular se sale del cuadro
  if (V && !cls) { const w = Math.max(...[...e.querySelectorAll(".l > span")].map((x) => x.offsetWidth)); if (w > W - 160) e.style.fontSize = (parseFloat(e.style.fontSize) * (W - 160)) / w + "px"; } return e; };
await Promise.all([document.fonts.load("900 40px Disp"), document.fonts.load("700 40px Body")]);
const inn = (e, at, d = 0.75) => tl.fromTo(e.querySelectorAll(".l > span"), { yPercent: 142, rotate: 3 }, { yPercent: 0, rotate: 0, duration: d, ease: "power4.out", stagger: 0.08 }, at);
const out = (e, at) => tl.to(e.querySelectorAll(".l > span"), { yPercent: -142, duration: 0.4, ease: "power3.in", stagger: 0.04 }, at);
const swap = (sc, list, css, last) => list.forEach(([at, s], i) => { const e = text(sc, s, css); inn(e, at); const end = list[i + 1]?.[0] ?? last; if (end) out(e, end - 0.38); });
const clips = [], taps = [], pops = [], chimes = [], ticks = [], whoosh = [];

const wash = h('<div class="wash"></div>'), dust = h("<canvas></canvas>"); dust.width = W; dust.height = H;
const scene = (a, b) => { const e = h('<div class="scene"></div>'); tl.set(e, { visibility: "visible" }, a); if (b) tl.set(e, { visibility: "hidden" }, b); return e; };
/** Pantalla con espesor. kind: desk | phone. La película arranca en `at` desde el segundo `off` del rodaje, a velocidad `rate`. */
async function device(sc, kind, clip, at, { off = 0, rate = 1, refl = false } = {}) {
  const o = h('<div class="o"></div>', sc), n = kind === "phone" ? 13 : 7;
  const e = h(`<div class="dev ${kind}">${Array.from({ length: n }, (_, i) => `<i class="${i && i < n - 1 ? "" : "rim"}" style="transform:translateZ(${(i - n) * 2.4}px)"></i>`).join("")}<div class="bez"></div><div class="face"><img>${kind === "phone" ? '<div class="isl"></div>' : ""}<div class="rip"></div><div class="cur"></div><div class="sheen"></div></div></div>`, o);
  const meta = await (await fetch(`/clips/${clip}.json`)).json(), c = { e, clip, at, off, rate, meta, sc, img: e.querySelector(".face img"), cur: e.querySelector(".cur"), rip: e.querySelector(".rip"), phone: kind === "phone" };
  if (refl) { const f = h(`<div class="refl" style="left:-720px;top:434px;width:1440px;height:810px"><img style="width:100%;transform:scaleY(-1)"></div>`, o); c.refl = f.firstChild; }
  clips.push(c); c.time = (f) => at + (f / 30 - off) / rate; taps.push(...meta.taps.map(c.time)); return { o, e, c, sheen: e.querySelector(".sheen") };
}
const cam = (o, at, d, v, ease = "power3.inOut") => tl.to(o, { duration: d, ease, ...v }, at);
const set = (o, v) => gsap.set(o, { force3D: true, ...v });
/** Encuadra el punto (u,v) de una pantalla de w×h en la posición (cx,cy) del cuadro. */
const aim = (w, hh, u, v, s, cx = 0, cy = 0) => ({ x: cx - (u - 0.5) * w * s, y: cy - (v - 0.5) * hh * s, scale: s });

/* ═ 1. Eclipse (0–5) y 7. Cierre (43–50) ═ */
function eclipse(sc, a) {
  const o = h('<div class="o"></div>', sc), halo = h('<div class="halo"></div>', o), p = h('<div class="piz"><img class="dim" src="/cut/pepperoni.png"><img class="lit" src="/cut/pepperoni.png"></div>', o);
  gsap.set(p.querySelector(".dim"), { filter: "brightness(.035) saturate(.7)" }); return { o, halo, p, lit: p.querySelector(".lit"), dim: p.querySelector(".dim") };
}
const crescent = (el, at, d, from, to, ease = "sine.inOut") => { const q = { ...from }; const ap = () => { el.style.webkitMask = `radial-gradient(circle ${q.r}px at ${q.x}% ${q.y}%, transparent ${q.s}%, #000 100%)`; el.style.opacity = q.o; }; if (at === 0 || from.first) ap(); tl.fromTo(q, from, { ...to, duration: d, ease, onUpdate: ap, immediateRender: false }, at); };
const logo = (sc, css) => h(`<div class="logo" style="${css}"><svg viewBox="${LOGO_VIEWBOX}"><path fill="currentColor" d="${LOGO_PATH}"/></svg></div>`, sc);

const s1 = scene(0, 5.12), e1 = eclipse(s1);
set(e1.o, { scale: D(0.92, 0.94), y: D(0, -60) }); set(e1.halo, { opacity: 0, scale: 0.9 }); e1.lit.style.opacity = 0;
tl.to(e1.halo, { opacity: 0.95, scale: 1.05, duration: 3.2, ease: "power2.out" }, 0.9).fromTo(e1.p, { rotate: -16 }, { rotate: 12, duration: 5.2, ease: "none" }, 0);
crescent(e1.lit, 0.9, 3.3, { r: 660, x: 44, y: 60, s: 74, o: 0 }, { r: 640, x: 34, y: 78, s: 66, o: 1 });
const l1 = logo(s1, `left:50%;top:50%;width:${D(620, 640)}px;margin:${D(-282, -330)}px 0 0 ${D(-310, -320)}px;filter:drop-shadow(0 10px 50px #000c)`);
tl.fromTo(l1, { clipPath: "inset(0 100% 0 0)", x: -30 }, { clipPath: "inset(0 0% 0 0)", x: 0, duration: 1.1, ease: "power4.inOut" }, 1.1);
const t1 = text(s1, "Una nueva|experiencia digital.", `top:${D(778, 1118)}px;font-size:${D(72, 78)}px`, "c"); inn(t1, 2.1, 0.9);
tl.fromTo(l1, { scale: 1 }, { scale: 1.05, duration: 3, ease: "none", immediateRender: false }, 1.4);
out(t1, 4.2); tl.to(l1, { scale: 3.4, opacity: 0, duration: 0.7, ease: "power3.in" }, 4.35).to(e1.o, { scale: 4.6, duration: 0.85, ease: "power4.in" }, 4.27);
crescent(e1.lit, 4.21, 0.7, { r: 640, x: 34, y: 78, s: 66, o: 1 }, { r: 60, x: -30, y: 130, s: 10, o: 1 }, "power2.in");

/* ═ 2. La web (5–12) ═ */
const s2 = scene(5, 12.2);
if (!V) {
  const d = await device(s2, "desk", "d-hero", 5.05, { refl: true });
  set(d.o, { x: 420, y: 60, z: 700, rotationY: -42, rotationX: 10, rotationZ: 3, scale: 1 });
  cam(d.o, 5, 2.6, { x: 0, y: -14, z: 0, rotationY: -7, rotationX: 3, rotationZ: 0, scale: 1.13 }, "expo.out");
  cam(d.o, 7.25, 1.5, { ...aim(1440, 810, 0.27, 0.68, 1.9, 0, 40), rotationY: 9, rotationX: 4 });
  cam(d.o, 9.55, 1.5, { x: 390, y: 10, scale: 0.92, rotationY: -20, rotationX: 4 });
  cam(d.o, 11.05, 0.6, { x: 375, rotationY: -17 }, "none"); cam(d.o, 11.6, 0.6, { x: -2300, rotationY: 30 }, "power3.in");
  tl.fromTo(d.sheen, { xPercent: -60 }, { xPercent: 70, duration: 6, ease: "sine.inOut" }, 5);
  swap(s2, [[10.1, "Entra|por los|<b>ojos.</b>"]], "left:100px;top:330px;font-size:186px", 12.05);
} else {
  const d = await device(s2, "phone", "m-hero", 5.05);
  set(d.o, { x: 0, y: 40, z: 0, scale: 2.79, rotationX: 0 }); cam(d.o, 5, 2.3, { scale: 2.72 }, "none");
  cam(d.o, 7.2, 1.7, { scale: 1.44, y: 215, rotationY: -20, rotationX: 7, rotationZ: 2 }); cam(d.o, 8.9, 2.6, { rotationY: 12, rotationZ: -1 }, "sine.inOut"); cam(d.o, 11.55, 0.65, { y: -2300, rotationX: -30 }, "power3.in");
  tl.fromTo(d.sheen, { xPercent: -60 }, { xPercent: 70, duration: 6, ease: "sine.inOut" }, 5);
  swap(s2, [[8.1, "Entra por|los <b>ojos.</b>"]], "left:80px;top:200px;font-size:206px", 11.85);
}

/* ═ 3. La carta (12–20) ═ */
const s3 = scene(11.8, 20.2), CATS = [["pizzas", "Pizzas", "margherita"], ["burgers", "Burgers", "tower"], ["texmex", "Tex-Mex", "nachos"], ["entradas", "Entradas", "rings"], ["salads", "Salads & Wraps", "wrap"], ["sandwiches", "Sandwiches", "club"], ["specials", "Specials", "shrimpasta"], ["postres", "Postres", "volcan"], ["bebidas", "Bebidas", "juice"]];
const PW = D(1120, 660), PH = D(630, 1428), GAP = D(1330, 1560), wall = h('<div class="o"></div>', s3), T3 = 12, STEP = 0.56;
CATS.forEach(([id], i) => {
  const p = h(`<div class="panel" style="width:${PW}px;height:${PH}px;margin:${-PH / 2}px 0 0 ${-PW / 2}px"><img src="/stills/${V ? "m" : "d"}-${id}.jpg"></div>`, wall), odd = i % 2 ? 1 : -1;
  set(p, D({ x: i * GAP, y: 0, z: 0, rotationY: odd * 13, rotationZ: odd * -1.2 }, { x: odd * 40, y: i * GAP, z: 0, rotationY: odd * 14, rotationX: 6, rotationZ: odd * 2 }));
  const c = i % 3, r = Math.floor(i / 3), at = 17.05 + (Math.abs(c - 1) + Math.abs(r - 1)) * 0.05;
  tl.to(p, { ...D({ x: 8 * GAP + (c - 1) * 1170, y: (r - 1) * 680 }, { x: (c - 1) * 700, y: 8 * GAP + (r - 1) * 1480 }), z: 0, rotationY: 0, rotationX: 0, rotationZ: 0, duration: 1.15, ease: "expo.inOut" }, at);
  const x = CATS[i][2], q = h(`<img class="cut" src="/cut/${x}.png" style="width:${D(470, 520)}px;filter:drop-shadow(0 40px 40px #000a)">`, wall);
  const px = D(i * GAP + 440, 270 * -odd - 260), py = D(60, i * GAP + 330), ta = T3 + i * STEP;
  set(q, { x: px, y: py, z: 260, rotationZ: 0 }); tl.fromTo(q, { rotationZ: odd * -30, scale: 0.6, opacity: 0 }, { rotationZ: odd * 6, scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.5)" }, ta - 0.22);
  tl.to(q, { opacity: 0, scale: 0.7, duration: 0.3, ease: "power2.in" }, i === 8 ? 16.95 : ta + STEP - 0.05); if (i) ticks.push(ta - 0.05);
});
{ // la cámara avanza de a pasos, sin frenar del todo
  const cp = { i: -1.4 }, far = { z: 0 }, ax = V ? "y" : "x"; const place = () => gsap.set(wall, { [ax]: -cp.i * GAP + (V ? 170 : 0) * (1 - far.z), rotationY: 0 }); place();
  const upd = { onUpdate: place }; tl.to(cp, { i: 0, duration: 0.7, ease: "power3.out", ...upd }, 11.75);
  for (let i = 1; i < 9; i++) tl.to(cp, { i, duration: STEP * 0.98, ease: "power3.inOut", ...upd }, T3 + i * STEP - STEP * 0.62);
  tl.to(far, { z: 1, duration: 1.3, ease: "expo.inOut", ...upd }, 17);
  const w2 = h("<div></div>", s3); w2.remove(); set(s3, { transformOrigin: "50% 50%" });
  tl.to(s3, { z: D(-1950, -2100), rotationY: D(-24, 0), rotationX: D(8, 20), rotationZ: D(0, -6), x: D(420, 0), y: D(0, 190), duration: 1.35, ease: "expo.inOut" }, 17).to(s3, { rotationY: D(-18, 0), rotationX: D(6, 15), rotationZ: D(0, -3), duration: 1.6, ease: "none" }, 18.3).to(s3, D({ x: -3600, duration: 0.6, ease: "power3.in" }, { y: -3600, duration: 0.6, ease: "power3.in" }), 19.6);
}
const t3 = h('<div class="scene" style="transform-style:flat"></div>'); tl.set(t3, { visibility: "visible" }, 11.9).set(t3, { visibility: "hidden" }, 20.1);
const shade = h(`<div style="position:absolute;inset:0;background:${D("linear-gradient(#0000 60%,#0c0b0ae6)", "linear-gradient(#0c0b0af2 8%,#0000 30%)")}"></div>`, t3); tl.to(shade, { opacity: 0, duration: 0.5 }, 16.9);
CATS.forEach(([, n], i) => { const e = text(t3, n, D("left:110px;bottom:70px;font-size:230px", "left:80px;top:190px;font-size:" + (n.length > 11 ? 148 : 214) + "px")), sp = e.querySelector(".l > span"), at = T3 + i * STEP; tl.fromTo(sp, { yPercent: 142 }, { yPercent: 0, duration: 0.34, ease: "power3.out" }, at - 0.16).to(sp, { yPercent: -142, duration: 0.26, ease: "power2.in" }, i === 8 ? 16.9 : at + STEP - 0.24); });
const sh2 = h(`<div style="position:absolute;inset:0;opacity:0;background:${D("linear-gradient(90deg,#0c0b0af5 22%,#0c0b0a00 62%)", "linear-gradient(#0c0b0af5 16%,#0c0b0a00 44%)")}"></div>`, t3); tl.to(sh2, { opacity: 1, duration: 0.8 }, 17.3).to(sh2, { opacity: 0, duration: 0.4 }, 19.7);
swap(t3, [[17.7, D("Toda|la carta,|<b>a un toque.</b>", "Toda la carta,|<b>a un toque.</b>")]], D("left:110px;top:290px;font-size:196px", "left:80px;top:190px;font-size:190px"), 20);

/* ═ 4. El pedido (20–28) ═ */
const s4 = scene(19.8, 28.1), flat4 = scene(19.9, 28.1); flat4.style.transformStyle = "flat"; tl.fromTo(flat4, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 20);
{
  const d = await device(s4, V ? "phone" : "desk", V ? "m-order" : "d-order", 20, { off: 0.1 }), c4 = [[20.35, D("Elegí<br>una.", "Elegí una.")], [21.45, D("El|<b>tamaño.</b>", "El <b>tamaño.</b>")], [22.65, D("Sumale|<b>lo que|quieras.</b>", "Sumale|<b>lo que quieras.</b>")], [24.05, D("El total|<b>se calcula|solo.</b>", "El total|<b>se calcula solo.</b>")], [25.65, D("Y al|<b>carrito.</b>", "Y al <b>carrito.</b>")]];
  c4[0][1] = D("Elegí|la tuya.", "Elegí la tuya.");
  if (!V) {
    set(d.o, { x: 2300, y: 0, scale: 1.02, rotationY: 34 }); cam(d.o, 19.75, 1.05, { x: 330, y: 0, scale: 0.98, rotationY: -15, rotationX: 3 }, "power3.out");
    cam(d.o, 20.85, 1.2, { ...aim(1440, 810, 0.51, 0.5, 1.3, 390, 0), rotationY: -7, rotationX: 2 }); cam(d.o, 22.1, 1.2, { ...aim(1440, 810, 0.53, 0.5, 1.32, 392, 0), rotationY: 5, rotationX: 0 }); cam(d.o, 23.5, 1.5, { ...aim(1440, 810, 0.53, 0.55, 1.32, 392, 0), rotationY: -4 }, "sine.inOut");
    cam(d.o, 25.1, 1.3, { ...aim(1440, 810, 0.72, 0.5, 1.22, 250, 0), rotationY: -14, rotationX: 2 }); cam(d.o, 26.4, 1.1, { ...aim(1440, 810, 0.74, 0.5, 1.26, 240, 0), rotationY: -10 }, "none"); cam(d.o, 27.5, 0.6, { x: -2600, rotationY: 26 }, "power3.in");
    const g = h('<div style="position:absolute;inset:0;background:linear-gradient(90deg,#0c0b0af2 24%,#0c0b0a00 47%)"></div>', flat4);
    swap(g.parentNode, c4, "left:100px;top:350px;font-size:150px", 28);
  } else {
    set(d.o, { x: 0, y: 2300, scale: 1.8, rotationX: 30 }); cam(d.o, 19.75, 1.05, { y: 330, scale: 1.62, rotationX: 5, rotationY: -8 }, "power3.out"); cam(d.o, 20.9, 1.2, { y: 420, scale: 1.92, rotationY: 5, rotationX: 2 }); cam(d.o, 22.4, 2.4, { y: 400, rotationY: -4, scale: 1.96 }, "sine.inOut"); cam(d.o, 25.1, 1.2, { y: 345, scale: 1.64, rotationY: 9 }); cam(d.o, 26.3, 1.2, { rotationY: 4 }, "none"); cam(d.o, 27.5, 0.6, { y: -2400, rotationX: -30 }, "power3.in");
    const g = h('<div style="position:absolute;inset:0;background:linear-gradient(#0c0b0af5 21%,#0c0b0a00 31%)"></div>', flat4);
    swap(g.parentNode, c4, "left:80px;top:180px;font-size:184px", 28);
  }
  tl.fromTo(d.sheen, { xPercent: 60 }, { xPercent: -70, duration: 7, ease: "sine.inOut" }, 20);
  pops.push(d.c.time(89), d.c.time(105)); chimes.push(d.c.time(150)); whoosh.push([d.c.time(152), 0.7]);
}

/* ═ 5. En el celular (28–36) ═ */
const s5 = scene(27.8, 36.2);
{
  const back = h('<img class="cut" src="/cut/margherita.png" style="width:900px;filter:blur(5px) brightness(.62)">', h('<div class="o"></div>', s5)), fore = h('<img class="cut" src="/cut/tower.png" style="width:760px;filter:blur(7px) brightness(.8)">', h('<div class="o"></div>', s5));
  set(back, { xPercent: -50, yPercent: -50, x: D(960, 330), y: D(-250, -260), z: -500 }); set(fore, { xPercent: -50, yPercent: -50, x: D(960, -480), y: D(470, 760), z: 420 });
  tl.fromTo(back, { rotationZ: -30, opacity: 0 }, { rotationZ: 24, opacity: 1, duration: 8, ease: "none" }, 28); tl.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.8 }, 28.1); tl.fromTo(fore, { y: "+=500" }, { y: "-=560", duration: 1.6, ease: "power3.out" }, 28.1); tl.to(fore, { y: "-=50", rotationZ: -7, duration: 6, ease: "sine.inOut" }, 29.7);
  const d = await device(s5, "phone", "m-tour", 28.2, { off: 0.55 }), R = D({ x: 330, y: 0, scale: 1.06 }, { x: 0, y: 250, scale: 1.45 });
  set(d.o, { ...R, x: R.x + D(900, 0), y: R.y + D(0, 1500), rotationY: 200, rotationZ: D(12, -10), rotationX: 10 });
  cam(d.o, 27.85, 1.75, { ...R, rotationY: -24, rotationZ: 3, rotationX: 6 }, "expo.out"); cam(d.o, 29.6, 3, { rotationY: 13, rotationZ: -1.5, rotationX: 2 }, "sine.inOut"); cam(d.o, 32.4, 2.8, { rotationY: -13, rotationZ: 1, scale: R.scale * 1.05 }, "sine.inOut");
  cam(d.o, 35.55, 0.65, D({ x: -1900, rotationY: -60 }, { y: -2300, rotationX: -30 }), "power3.in"); tl.to([back, fore], { opacity: 0, duration: 0.4 }, 35.6);
  tl.fromTo(d.sheen, { xPercent: -60 }, { xPercent: 60, duration: 2.6, ease: "sine.inOut" }, 28.4).to(d.sheen, { xPercent: -50, duration: 4, ease: "sine.inOut" }, 31.2);
  swap(s5, [[28.45, D("Hecha|para el|<b>celular.</b>", "Hecha para|el <b>celular.</b>")], [32.5, D("Se usa|con <b>una|mano.</b>", "Se usa con|<b>una mano.</b>")]], D("left:150px;top:290px;font-size:212px", "left:80px;top:190px;font-size:208px"), 35.95);
  chimes.push(d.c.time(198));
}

/* ═ 6. Retirar, delivery, WhatsApp (36–43) ═ */
const s6 = scene(35.8, 43.1);
{
  const a = await device(s6, "phone", "m-retiro", 36.1, { off: 0.35, rate: 1.4 }), b = await device(s6, "phone", "m-delivery", 36.25, { off: 0.35, rate: 1.4 });
  const A = D({ x: -243, y: 34, scale: 0.98 }, { x: -262, y: 170, scale: 1.14 }), Bb = D({ x: 243, y: 34, scale: 0.98 }, { x: 262, y: 330, scale: 1.14 });
  set(a.o, { ...A, ...D({ x: 1700 }, { y: 2000 }), rotationY: 60 }); set(b.o, { ...Bb, ...D({ x: 2400 }, { y: 2500 }), rotationY: 60 });
  cam(a.o, 35.75, 1.2, { ...A, rotationY: 17, rotationX: 3 }, "expo.out"); cam(b.o, 35.85, 1.2, { ...Bb, rotationY: -17, rotationX: 3 }, "expo.out"); cam(a.o, 36.95, 3.3, { rotationY: 9 }, "none"); cam(b.o, 37.05, 3.2, { rotationY: -9 }, "none");
  const ta = text(s6, D("Pedido|para|<b>retirar</b>", "Pedido para|<b>retirar</b>"), D("right:1480px;top:400px;font-size:128px;text-align:right", "left:70px;top:190px;font-size:128px")), tb = text(s6, D("Pedido|<b>delivery</b>", "Pedido|<b>delivery</b>"), D("left:1480px;top:458px;font-size:128px", "right:70px;top:350px;font-size:128px;text-align:right"));
  inn(ta, 36.5); inn(tb, 36.75); out(ta, 40.25); out(tb, 40.3);
  cam(a.o, 40.35, 1.1, D({ x: -760, z: -900, rotationY: 42 }, { x: -420, y: 40, z: -1300, rotationY: 30 })); cam(b.o, 40.35, 1.1, D({ x: 700, z: -500, rotationY: -26 }, { x: 330, y: 200, z: -900, rotationY: -24 }));
  const dim = h('<div style="position:absolute;inset:0;opacity:0;background:#0c0b0ab8;transform:translateZ(-60px)"></div>', s6); tl.to(dim, { opacity: 1, duration: 0.8 }, 40.45);
  const MW = D(600, 800), m = h(`<div class="msg" style="width:${MW}px;margin:${(-MW * 1.6) / 2}px 0 0 ${-MW / 2}px"><img src="/clips/mensaje.png"></div>`, h('<div class="o"></div>', s6));
  tl.fromTo(m, { x: D(270, 262), y: D(180, 420), z: 60, scale: 0.1, opacity: 0, rotationY: -40 }, { x: D(500, 0), y: D(0, 390), z: 120, scale: D(0.96, 0.78), opacity: 1, rotationY: D(-15, -9), rotationX: 3, duration: 1.05, ease: "back.out(1.15)" }, 40.45); tl.to(m, { rotationY: D(-7, 5), y: "-=20", duration: 1.7, ease: "sine.inOut" }, 41.45);
  tl.to([m, a.o, b.o], { opacity: 0, scale: "*=0.92", duration: 0.35, ease: "power2.in" }, 42.7);
  swap(h('<div class="scene" style="visibility:inherit;transform-style:flat;transform:translateZ(300px) scale(.857)"></div>', s6), [[40.8, D("Tu pedido,|<b>ya escrito</b>|en WhatsApp.", "Tu pedido,|<b>ya escrito</b>|en WhatsApp.")]], D("left:110px;top:320px;font-size:176px", "left:110px;top:330px;font-size:172px"), 43);
  chimes.push(b.c.time(186)); whoosh.push([40.6, 0.9]);
}

/* ═ 7. Cierre ═ */
const s7 = scene(42.95), e7 = eclipse(s7); set(e7.o, { y: D(0, -60), scale: 1.25 }); e7.lit.style.opacity = 0; set(e7.halo, { scale: 1.2, opacity: 0 });
tl.to(e7.halo, { opacity: 0.95, scale: 1.05, duration: 0.7, ease: "power3.out" }, 43).to(e7.o, { scale: 0.94, duration: 3.6, ease: "power3.out" }, 43).fromTo(e7.p, { rotate: 10 }, { rotate: 40, duration: 7, ease: "none" }, 43);
crescent(e7.lit, 43, 3.4, { r: 640, x: 40, y: 72, s: 62, o: 1 }, { r: 660, x: 45, y: 58, s: 78, o: 0.9 });
const l7 = logo(s7, `left:50%;top:50%;width:${D(560, 620)}px;margin:${D(-290, -340)}px 0 0 ${D(-280, -310)}px;filter:drop-shadow(0 10px 50px #000c)`);
tl.fromTo(l7, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power4.inOut" }, 43.05).fromTo(l7, { scale: 1 }, { scale: 1.05, duration: 3.6, ease: "none" }, 43);
const t7 = text(s7, "Tu experiencia digital|comienza aquí.", `top:${D(742, 1106)}px;font-size:${D(78, 84)}px`, "c"); inn(t7, 43.8);
out(t7, 46.35); tl.to(l7, { opacity: 0, y: -40, duration: 0.45, ease: "power2.in" }, 46.4).to(e7.o, { opacity: 0, scale: 0.8, duration: 0.6, ease: "power2.in" }, 46.35);
const cg = h(`<div class="t c cg" style="top:${D(385, 770)}px;color:var(--cream)">${[..."CINGROUP"].map((x) => `<span class="l"><span>${x}</span></span>`).join("")}</div>`, s7);
tl.fromTo(cg.querySelectorAll(".l > span"), { yPercent: 115 }, { yPercent: 0, duration: 0.95, ease: "expo.out", stagger: 0.045 }, 46.95).fromTo(cg, { letterSpacing: "-.02em" }, { letterSpacing: "-.055em", duration: 1.8, ease: "power3.out" }, 46.95);
const bar7 = h(`<div style="position:absolute;left:50%;top:${D(622, 975)}px;width:${D(900, 780)}px;height:4px;margin-left:${D(-450, -390)}px;background:var(--gold)"></div>`, s7); tl.fromTo(bar7, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "expo.inOut" }, 47.15);
const tg = text(s7, D("Strategy · Design · Digital Experiences", "Strategy · Design|Digital Experiences"), `top:${D(662, 1020)}px;font-size:${D(62, 78)}px;font-weight:800`, "c"); inn(tg, 47.6);

/* Luz ambiente, brasas y negro */
const vig = h('<div class="vig"></div>'), black = h('<div id="black"></div>');
tl.set(wash, { opacity: 0 }, 0).to(wash, { opacity: 0.9, duration: 1, ease: "power2.out" }, 5).to(wash, { opacity: 0, duration: 0.4 }, 42.6).to(wash, { opacity: 0.55, duration: 1.2 }, 46.9);
tl.fromTo(wash, { xPercent: D(18, 0), yPercent: 0 }, { xPercent: D(-14, 0), yPercent: D(4, 14), duration: 38, ease: "none", immediateRender: false }, 5);
tl.to(black, { opacity: 0, duration: 0.9 }, 0.1).to(black, { opacity: 1, duration: 0.6, ease: "power2.in" }, 49.35).set({}, {}, 50);
const g = dust.getContext("2d"), P = Array.from({ length: 70 }, (_, i) => { const r = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); }; return { x: r(1), y: r(2), s: 1.5 + r(3) ** 5 * 34, v: 0.02 + r(4) * 0.05, a: 0.1 + r(5) * 0.5, p: r(6) * 6.28 }; });
function embers(t) {
  g.clearRect(0, 0, W, H); const k = t < 5 ? Math.min(1, Math.max(0, (t - 0.9) / 2)) : t > 46.5 ? 0.5 : 1;
  for (const q of P) { const y = (((q.y - t * q.v) % 1) + 1) % 1, x = q.x + Math.sin(t * 0.5 + q.p) * 0.025, big = q.s > 9, r = q.s * (big ? 1.6 : 1.3), a = q.a * (big ? 0.16 : 1) * k * (0.7 + 0.3 * Math.sin(t * 2.3 + q.p)) * Math.min(1, y * 6, (1 - y) * 6); const gr = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, r); gr.addColorStop(0, `rgba(255,190,90,${a})`); gr.addColorStop(big ? 0.75 : 0.3, `rgba(245,150,46,${a * 0.7})`); gr.addColorStop(1, "rgba(245,120,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x * W, y * H, r, 0, 7); g.fill(); }
}
window.cues = { taps: taps.filter((t) => t > 5 && t < 43), pops, chimes, ticks, whoosh };
let lastSrc = new Map();
/** Lleva la película al instante t. `ft` es el cuadro base: los sub-instantes del desenfoque comparten el mismo fotograma de web. */
window.seek = async (t, ft = t) => {
  tl.seek(t, false); embers(t); const w = [];
  for (const c of clips) {
    if (c.sc.style.visibility !== "visible" && getComputedStyle(c.sc).visibility !== "visible") continue;
    const f = Math.max(0, Math.min(c.meta.n - 1, Math.round(((ft - c.at) * c.rate + c.off) * 30))), src = `/clips/${c.clip}/${String(f).padStart(4, "0")}.jpg`;
    if (lastSrc.get(c) !== src) { lastSrc.set(c, src); c.img.src = src; w.push(c.img.decode()); if (c.refl) { c.refl.src = src; w.push(c.refl.decode()); } }
    const [x, y] = c.meta.cur[f], near = c.meta.taps.reduce((m, k) => (Math.abs(k - f) < Math.abs(m - f) ? k : m), 1e6), dt = (f - near) / 30, Hh = c.phone ? 892 : 810, py = c.phone ? (48 + y * 844) / Hh : y;
    const vis = c.phone ? Math.max(0, 1 - Math.max(0, Math.abs(dt) - 0.12) / 0.2) : ft - c.at < 1 && c.clip === "d-hero" ? 0 : c.clip === "d-hero" && ft - c.at > 4.9 ? Math.max(0, 1 - (ft - c.at - 4.9) * 4) : 1, press = Math.abs(dt) < 0.1 ? 0.72 : 1;
    c.cur.style.cssText = `left:${x * 100}%;top:${py * 100}%;opacity:${vis * 0.95};transform:scale(${press})`;
    const rt = dt >= 0 && dt < 0.5 ? dt / 0.5 : 1; c.rip.style.cssText = `left:${x * 100}%;top:${py * 100}%;opacity:${1 - rt};transform:scale(${1 + rt * 2.6})`;
  }
  await Promise.all(w); await new Promise((r) => requestAnimationFrame(() => r()));
};
await document.fonts.load("900 40px Disp"); await document.fonts.load("600 40px Body"); await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode().catch((e) => console.error("img", i.src))));
await seek(0); window.ready = true;
