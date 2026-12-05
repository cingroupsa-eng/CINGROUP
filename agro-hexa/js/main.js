/* =========================================================
   AGRO HEXA — Interacciones
   ---------------------------------------------------------
   ✏️  PERSONALIZACIÓN: editá solo el bloque CONFIG y los
   arreglos de datos (CASES, PLANS, TESTIMONIALS, FAQ).
   ========================================================= */

const CONFIG = {
  // Número de WhatsApp en formato internacional, SOLO dígitos (sin +, espacios ni guiones).
  // ⚠️ Reemplazar por el número real de Agro Hexa antes de publicar.
  WHATSAPP_NUMBER: "595981000000",
  // Cómo se muestra el número en pantalla.
  WHATSAPP_LABEL: "+595 981 000 000",
  // Mensaje del botón rápido de WhatsApp.
  WHATSAPP_QUICK_MSG: "Hola Agro Hexa 👋 Quiero recibir información sobre sus servicios.",
  // Moneda y descuento anual.
  CURRENCY: "US$",
  ANNUAL_DISCOUNT: 0.20,
  ZAFRAS_PER_YEAR: 2,
  // Video del banner (opcional). Pegá una URL de embed de YouTube/Vimeo,
  // ej. "https://www.youtube.com/embed/XXXXXXXXXXX". Vacío = recorrido de fotos animado.
  VIDEO_EMBED_URL: ""
};

const IMG = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
const FALLBACK = "img/fallback.svg";

const CASES = [
  {
    id: "san-rafael",
    title: "Estancia San Rafael",
    meta: "Itapúa · Soja / Trigo · 2.300 ha",
    tag: "Soja",
    img: IMG("1530836369250-ef72a3f5cda8"),
    kpi: ["+24%", "rinde en soja"],
    challenge: "Rindes muy dispares entre lotes vecinos y aplicaciones de fertilizante uniformes en todo el campo, sin información de suelo actualizada.",
    solution: "Muestreo por ambientes, mapas de fertilidad y prescripciones de dosis variable cargadas directamente en la sembradora. Monitoreo NDVI semanal con alertas.",
    metrics: [["+24%", "Rinde promedio en soja"], ["−17%", "Fertilizante fosforado"], ["3", "Ambientes productivos definidos"]],
    quote: "Dejamos de tratar el campo como si fuera todo igual. Ahora cada lote recibe lo que necesita.",
    author: "Productor y propietario, Itapúa"
  },
  {
    id: "los-lapachos",
    title: "Agrícola Los Lapachos",
    meta: "Canindeyú · Maíz zafriña · 5.100 ha",
    tag: "Maíz",
    img: IMG("1586771107445-d3ca888129ff"),
    kpi: ["−21%", "costo por tonelada"],
    challenge: "Ventana de siembra de zafriña muy ajustada y falta de visibilidad sobre el avance de labores en tres frentes de trabajo distintos.",
    solution: "Plan de zafra digital con calendario de labores, control de stock de insumos y tablero de avance diario para el gerente y los encargados de cada frente.",
    metrics: [["−21%", "Costo por tonelada"], ["8 días", "Siembra anticipada"], ["100%", "Labores trazadas por lote"]],
    quote: "Hoy sé desde el celular cuánto avanzamos y cuánto nos cuesta cada hectárea. Eso antes era imposible.",
    author: "Gerente de operaciones, Canindeyú"
  },
  {
    id: "campo-norte",
    title: "Ganadera Campo Norte",
    meta: "Chaco · Pasturas / Ganadería · 12.000 ha",
    tag: "Ganadería",
    img: IMG("1516253593875-bd7ba052fbc5"),
    kpi: ["+38%", "carga animal"],
    challenge: "Pasturas degradadas, sin datos de biomasa disponible y rotaciones de potreros decididas a ojo durante la seca.",
    solution: "Estimación satelital de biomasa por potrero, plan de pastoreo rotativo y recomendación de resiembra en los sectores más degradados.",
    metrics: [["+38%", "Carga animal sostenida"], ["+0,2 kg", "Ganancia diaria por cabeza"], ["46", "Potreros monitoreados"]],
    quote: "Con los mapas de biomasa entramos a la seca con un plan, no con incertidumbre.",
    author: "Administrador, Chaco paraguayo"
  }
];

const PLANS = [
  {
    id: "inicial",
    name: "Inicial / Parcela",
    desc: "Para productores que quieren empezar a medir y decidir con datos.",
    price: 890,
    unit: "hasta 300 ha",
    features: ["Monitoreo satelital NDVI cada 5 días", "1 muestreo de suelo por zafra", "Reporte mensual con recomendaciones", "Soporte por WhatsApp en horario comercial"],
    cta: "Elegir Inicial"
  },
  {
    id: "zafra-pro",
    name: "Zafra Pro",
    desc: "El plan más elegido por establecimientos medianos y en crecimiento.",
    price: 2490,
    unit: "hasta 2.000 ha",
    featured: true,
    features: ["Todo lo del plan Inicial", "Prescripciones de dosis variable", "Plan de zafra y costos por lote", "Agrónomo asignado + 4 visitas a campo", "Alertas tempranas en 48 h"],
    cta: "Elegir Zafra Pro"
  },
  {
    id: "corporativo",
    name: "Corporativo / Gran Escala",
    desc: "Para grupos productores, empresas y cooperativas multi-establecimiento.",
    price: 6900,
    prefix: "desde",
    unit: "más de 2.000 ha",
    features: ["Todo lo del plan Zafra Pro", "Tablero multi-establecimiento", "Cosecha, logística y comercialización", "Integración con maquinaria y ERP", "Equipo técnico dedicado"],
    cta: "Hablar con un asesor"
  }
];

const TESTIMONIALS = [
  { quote: "En la primera zafra ya recuperamos la inversión solo con el ahorro en fertilizante. El seguimiento del agrónomo hace la diferencia.", name: "Ricardo Benítez", role: "Productor de soja · Itapúa" },
  { quote: "Lo que más valoro es la rapidez: una alerta de chinche llegó antes de que la viéramos en el monitoreo propio. Salvamos el lote.", name: "Marta Giménez", role: "Ing. agrónoma · Alto Paraná" },
  { quote: "Teníamos mucha información desordenada. Agro Hexa la convirtió en un tablero que entiende cualquiera del equipo.", name: "Esteban Krause", role: "Director · Grupo agrícola, Canindeyú" }
];

const FAQ = [
  { q: "¿Cuánto tiempo lleva la implementación?", a: "Entre 7 y 15 días según la superficie. Incluye la carga de lotes, la primera serie de imágenes satelitales y la visita inicial del agrónomo asignado. Podés empezar en cualquier momento de la zafra." },
  { q: "¿Qué cultivos y actividades atienden?", a: "Soja, maíz, trigo, algodón, caña de azúcar, girasol, arroz y chía, además de pasturas y ganadería. También trabajamos operaciones mixtas agrícola-ganaderas." },
  { q: "¿Es compatible con mi maquinaria y mis procesos actuales?", a: "Sí. Exportamos prescripciones en ISOXML y Shapefile, compatibles con los principales monitores (John Deere, Case IH, New Holland, Trimble, entre otros). No necesitás cambiar tu forma de trabajar: nos adaptamos a ella." },
  { q: "¿Necesito conexión a internet en el campo?", a: "No para trabajar. Las recorridas se registran sin señal y se sincronizan cuando hay conexión. Los reportes y alertas te llegan por WhatsApp y email." },
  { q: "¿Qué tipo de soporte técnico incluyen los planes?", a: "Todos los planes incluyen soporte por WhatsApp. Desde Zafra Pro tenés un agrónomo asignado con visitas programadas; en Corporativo, un equipo técnico dedicado." },
  { q: "¿Cómo se factura y puedo cambiar de plan?", a: "Podés pagar por zafra o anual con 20% de ahorro. Es posible subir de plan en cualquier momento; el saldo se prorratea." }
];

/* =========================================================
   Utilidades
   ========================================================= */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Math.round(n).toLocaleString("es-PY");
const waLink = (text) => `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const imgTag = (src, alt, extra = "") =>
  `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" ${extra} onerror="this.onerror=null;this.src='${FALLBACK}'">`;

/* =========================================================
   Render de datos
   ========================================================= */
function renderCases() {
  $("#casesGrid").innerHTML = CASES.map((c, i) => `
    <article class="case reveal" style="transition-delay:${i * 0.1}s">
      <div class="case__media">${imgTag(c.img, c.title)}<span class="case__tag">${esc(c.tag)}</span></div>
      <div class="case__body">
        <p class="case__meta">${esc(c.meta)}</p>
        <h3 class="case__title">${esc(c.title)}</h3>
        <div class="case__kpi">
          <div><b>${esc(c.kpi[0])}</b><small>${esc(c.kpi[1])}</small></div>
          <button class="link-btn" data-case="${esc(c.id)}">Ver detalles <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </article>`).join("");
}

function renderPlans() {
  $("#plansGrid").innerHTML = PLANS.map((p, i) => `
    <article class="plan reveal ${p.featured ? "plan--featured" : ""}" style="transition-delay:${i * 0.1}s">
      ${p.featured ? '<span class="plan__badge">MÁS ELEGIDO</span>' : ""}
      <h3 class="plan__name">${esc(p.name)}</h3>
      <p class="plan__desc">${esc(p.desc)}</p>
      <p class="plan__price">${p.prefix ? `<small>${esc(p.prefix)}</small>` : ""}<small>${esc(CONFIG.CURRENCY)}</small><span class="plan__amount" data-base="${p.price}">${fmt(p.price)}</span></p>
      <p class="plan__period" data-unit="${esc(p.unit)}">por zafra · ${esc(p.unit)}</p>
      <ul class="plan__list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <a href="#contacto" class="btn ${p.featured ? "btn--lime" : "btn--outline"}" data-plan="${esc(p.id)}">${esc(p.cta)} <span aria-hidden="true">→</span></a>
    </article>`).join("");

  const select = $("#planSelect");
  PLANS.forEach((p) => {
    ["zafra", "anual"].forEach((period) => {
      const o = document.createElement("option");
      o.value = `${p.id}|${period}`;
      o.textContent = `${p.name} — ${period === "zafra" ? "Por zafra" : "Anual (−20%)"}`;
      select.appendChild(o);
    });
  });
}

function renderTestimonials() {
  $("#testimonialsGrid").innerHTML = TESTIMONIALS.map((t) => {
    const initials = t.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
    return `
    <figure class="tcard reveal" style="margin:0">
      <div class="tcard__stars" aria-label="5 de 5 estrellas">★★★★★</div>
      <blockquote class="tcard__quote" style="margin:0">“${esc(t.quote)}”</blockquote>
      <figcaption class="tcard__who"><span class="tcard__avatar" aria-hidden="true">${esc(initials)}</span><div><b>${esc(t.name)}</b><span>${esc(t.role)}</span></div></figcaption>
    </figure>`;
  }).join("");
}

function renderFaq() {
  $("#faqList").innerHTML = FAQ.map((f, i) => `
    <div class="qa${i === 0 ? " is-open" : ""}">
      <button class="qa__q" aria-expanded="${i === 0}" aria-controls="qa-${i}" id="qa-q-${i}">
        <span>${esc(f.q)}</span><span class="sol__icon" aria-hidden="true"></span>
      </button>
      <div class="qa__a" id="qa-${i}" role="region" aria-labelledby="qa-q-${i}"><div><p>${esc(f.a)}</p></div></div>
    </div>`).join("");
}

/* =========================================================
   Preloader
   ========================================================= */
function initPreloader() {
  const pre = $("#preloader"), bar = $("#preloaderBar"), count = $("#preloaderCount");
  let loaded = document.readyState === "complete";
  window.addEventListener("load", () => (loaded = true));
  const start = performance.now();
  const MIN = reduceMotion ? 200 : 1500, MAX = 4000;
  let shown = 0;

  const tick = (now) => {
    const t = now - start;
    const timeP = Math.min(t / MIN, 1) * 100;
    const target = loaded || t > MAX ? timeP : Math.min(timeP, 90);
    shown += (target - shown) * 0.18;
    if (target === 100 && shown > 99.5) shown = 100;
    bar.style.width = shown + "%";
    count.textContent = Math.floor(shown);
    if (shown < 100) return requestAnimationFrame(tick);
    setTimeout(() => {
      pre.classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      fitTexts();
    }, 250);
  };
  requestAnimationFrame(tick);
}

/* =========================================================
   Navbar: menú móvil, ocultar al bajar, link activo
   ========================================================= */
function initNav() {
  const nav = $("#nav"), burger = $("#navBurger");
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  burger.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  $$("#navLinks a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));

  let lastY = window.scrollY;
  const waFloat = $(".wa-float");
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (!nav.classList.contains("is-open")) nav.classList.toggle("is-hidden", y > lastY && y > 400);
    waFloat.classList.toggle("is-hidden", y < 500);
    lastY = y;
  }, { passive: true });
  waFloat.classList.toggle("is-hidden", window.scrollY < 500);

  const links = $$('#navLinks a:not(.btn)');
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => io.observe(s));
}

/* =========================================================
   Display gigante ajustado al ancho
   ========================================================= */
function fitTexts() {
  $$(".fit-text").forEach((el) => {
    const parent = el.parentElement;
    const cs = getComputedStyle(parent);
    const avail = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = "100px";
    el.style.display = "inline-block";
    const w = el.scrollWidth;
    el.style.display = "";
    if (w > 0) el.style.fontSize = (100 * avail / w) * 0.995 + "px";
  });
}

/* =========================================================
   Reveal + contadores
   ========================================================= */
function animateCount(el) {
  const to = parseFloat(el.dataset.to), pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  if (reduceMotion) { el.textContent = pre + fmt(to) + suf; return; }
  const dur = 1800, t0 = performance.now();
  const step = (now) => {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = pre + fmt(to * eased) + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      animateCount(e.target);
      cio.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  $$(".js-count").forEach((el) => cio.observe(el));
}

/* Manifiesto: palabras que se iluminan con el scroll */
function initWords() {
  const el = $(".js-words");
  if (!el) return;
  const wrap = (node) => {
    Array.from(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrap(n);
    });
  };
  wrap(el);
  const words = $$(".w", el);
  if (reduceMotion) { words.forEach((w) => w.classList.add("is-lit")); return; }
  let ticking = false;
  const update = () => {
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* Parallax suave del banner */
function initParallax() {
  if (reduceMotion) return;
  const banner = $(".video-banner"), img = banner && $("img", banner);
  if (!img) return;
  window.addEventListener("scroll", () => {
    const r = banner.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
    img.style.transform = `translate3d(0, ${p * -60}px, 0)`;
  }, { passive: true });
}

/* =========================================================
   Soluciones (acordeón + imagen)
   ========================================================= */
function initSolutions() {
  const items = $$(".sol"), imgs = $$(".sol-img"), num = $("#solNum");
  const activate = (idx) => {
    items.forEach((it, i) => {
      it.classList.toggle("is-active", i === idx);
      $(".sol__head", it).setAttribute("aria-expanded", i === idx);
    });
    imgs.forEach((im) => im.classList.toggle("is-active", +im.dataset.sol === idx));
    num.textContent = String(idx + 1).padStart(2, "0");
  };
  items.forEach((it, i) => $(".sol__head", it).addEventListener("click", () => activate(i)));
}

/* =========================================================
   FAQ
   ========================================================= */
function initFaq() {
  $("#faqList").addEventListener("click", (e) => {
    const btn = e.target.closest(".qa__q");
    if (!btn) return;
    const qa = btn.parentElement, open = !qa.classList.contains("is-open");
    $$(".qa", qa.parentElement).forEach((x) => { x.classList.remove("is-open"); $(".qa__q", x).setAttribute("aria-expanded", "false"); });
    qa.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
  });
}

/* =========================================================
   Modal genérico
   ========================================================= */
const Modal = (() => {
  const modal = $("#modal"), content = $("#modalContent");
  let lastFocus = null, onClose = null;
  const focusables = () => $$('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])', modal);

  function open(html, { className = "", closeCb = null } = {}) {
    lastFocus = document.activeElement;
    onClose = closeCb;
    content.className = "modal__content " + className;
    content.innerHTML = html;
    modal.hidden = false;
    modal.classList.remove("is-closing");
    document.body.classList.add("modal-open");
    $(".modal__panel", modal).scrollTop = 0;
    setTimeout(() => $(".modal__close", modal).focus(), 50);
  }
  function close() {
    if (modal.hidden) return;
    modal.classList.add("is-closing");
    setTimeout(() => {
      modal.hidden = true;
      content.innerHTML = "";
      document.body.classList.remove("modal-open");
      onClose && onClose();
      lastFocus && lastFocus.focus();
    }, reduceMotion ? 0 : 280);
  }
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  return { open, close };
})();

function initCaseModal() {
  $("#casesGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-case]");
    if (!btn) return;
    const c = CASES.find((x) => x.id === btn.dataset.case);
    if (!c) return;
    Modal.open(`
      <div class="mcase__hero">${imgTag(c.img.replace("w=1200", "w=1600"), c.title)}</div>
      <div class="mcase__body">
        <p class="eyebrow">${esc(c.meta)}</p>
        <h3 class="mcase__title" id="modalTitle">${esc(c.title)}</h3>
        <div class="mcase__cols">
          <div><h4>El desafío</h4><p>${esc(c.challenge)}</p></div>
          <div><h4>La solución</h4><p>${esc(c.solution)}</p></div>
        </div>
        <div class="mcase__kpis">${c.metrics.map((m) => `<div><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join("")}</div>
        <blockquote class="mcase__quote">“${esc(c.quote)}”<cite>— ${esc(c.author)}</cite></blockquote>
        <a href="#contacto" class="btn btn--lime mcase__cta" data-close>Quiero resultados así <span aria-hidden="true">→</span></a>
      </div>`);
  });
}

function initVideoModal() {
  const slides = [
    { img: IMG("1589923188900-85dae523342b", 1600), k: "01 · Satélite", t: "Leemos cada lote desde el espacio" },
    { img: IMG("1574943320219-553eb213f72d", 1600), k: "02 · Suelo", t: "Medimos lo que no se ve" },
    { img: IMG("1625246333195-78d9c38ad449", 1600), k: "03 · Aplicación", t: "Dosis justa, en el lugar justo" },
    { img: IMG("1605000797499-95a51c5269ae", 1600), k: "04 · Cosecha", t: "Cada tonelada, a su mejor precio" }
  ];
  $("#playBtn").addEventListener("click", () => {
    if (CONFIG.VIDEO_EMBED_URL) {
      const sep = CONFIG.VIDEO_EMBED_URL.includes("?") ? "&" : "?";
      Modal.open(`<div class="mvideo__stage"><iframe id="modalTitle" title="Video Agro Hexa" src="${esc(CONFIG.VIDEO_EMBED_URL + sep)}autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`, { className: "mvideo" });
      return;
    }
    Modal.open(`
      <div class="mvideo__stage" id="modalTitle" aria-label="Recorrido de campo Agro Hexa">
        ${slides.map((s, i) => `<figure class="mvideo__slide${i === 0 ? " is-active" : ""}" style="margin:0">${imgTag(s.img, s.t)}<figcaption><small>${esc(s.k)}</small>${esc(s.t)}</figcaption></figure>`).join("")}
      </div>
      <div class="mvideo__progress">${slides.map((_, i) => `<span class="${i === 0 ? "is-active" : ""}"><i></i></span>`).join("")}</div>`,
      { className: "mvideo", closeCb: () => clearInterval(timer) });
    let i = 0;
    const timer = setInterval(() => {
      const figs = $$(".mvideo__slide"), bars = $$(".mvideo__progress span");
      if (!figs.length) return clearInterval(timer);
      i = (i + 1) % figs.length;
      figs.forEach((f, j) => f.classList.toggle("is-active", j === i));
      bars.forEach((b, j) => {
        b.classList.remove("is-active");
        void b.offsetWidth; // reinicia la animación
        b.classList.toggle("is-done", j < i);
        b.classList.toggle("is-active", j === i);
      });
    }, 5000);
  });
}

/* =========================================================
   Planes: switch zafra / anual + preselección
   ========================================================= */
let currentPeriod = "zafra";
function initPlans() {
  const toggle = $(".toggle");
  $$(".toggle__opt").forEach((btn) => btn.addEventListener("click", () => {
    const period = btn.dataset.period;
    if (period === currentPeriod) return;
    currentPeriod = period;
    toggle.classList.toggle("is-annual", period === "anual");
    $$(".toggle__opt").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on);
    });
    $$(".plan__amount").forEach((el) => {
      const base = +el.dataset.base;
      const val = period === "anual" ? base * CONFIG.ZAFRAS_PER_YEAR * (1 - CONFIG.ANNUAL_DISCOUNT) : base;
      el.classList.add("is-swapping");
      setTimeout(() => { el.textContent = fmt(val); el.classList.remove("is-swapping"); }, reduceMotion ? 0 : 200);
    });
    $$(".plan__period").forEach((el) => {
      el.textContent = period === "anual"
        ? `por año (${CONFIG.ZAFRAS_PER_YEAR} zafras) · ${el.dataset.unit}`
        : `por zafra · ${el.dataset.unit}`;
    });
  }));

  $("#plansGrid").addEventListener("click", (e) => {
    const a = e.target.closest("[data-plan]");
    if (!a) return;
    const sel = $("#planSelect");
    sel.value = `${a.dataset.plan}|${currentPeriod}`;
    const field = sel.closest(".field");
    field.classList.remove("is-flash"); void field.offsetWidth; field.classList.add("is-flash");
  });
}

/* =========================================================
   WhatsApp: botones rápidos + formulario
   ========================================================= */
function initWhatsApp() {
  $$(".js-wa-quick").forEach((a) => {
    a.href = waLink(CONFIG.WHATSAPP_QUICK_MSG);
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$(".js-wa-label").forEach((a) => (a.textContent = CONFIG.WHATSAPP_LABEL));

  const form = $("#contactForm"), err = $("#formError");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const required = ["nombre", "empresa", "operacion"];
    let firstInvalid = null;
    required.forEach((name) => {
      const input = form.elements[name];
      const bad = !String(data[name] || "").trim();
      input.closest(".field").classList.toggle("is-invalid", bad);
      input.setAttribute("aria-invalid", bad);
      if (bad && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      err.textContent = "Completá los campos obligatorios marcados con *.";
      err.hidden = false;
      firstInvalid.focus();
      return;
    }
    err.hidden = true;

    let planTxt = "A definir";
    if (data.plan) {
      const [id, period] = data.plan.split("|");
      const p = PLANS.find((x) => x.id === id);
      if (p) planTxt = `${p.name} (${period === "anual" ? "Anual −20%" : "Por zafra"})`;
    }
    const msg = [
      "Hola Agro Hexa 👋 Quiero solicitar un diagnóstico.",
      "",
      `*Nombre:* ${data.nombre.trim()}`,
      `*Establecimiento / empresa:* ${data.empresa.trim()}`,
      `*Operación:* ${data.operacion}`,
      `*Plan de interés:* ${planTxt}`,
      data.mensaje && data.mensaje.trim() ? `*Mensaje:* ${data.mensaje.trim()}` : null
    ].filter((l) => l !== null).join("\n");

    const url = waLink(msg);
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
  });
  form.addEventListener("input", (e) => {
    const f = e.target.closest(".field");
    if (f && f.classList.contains("is-invalid") && e.target.value.trim()) {
      f.classList.remove("is-invalid");
      e.target.removeAttribute("aria-invalid");
    }
  });
}

/* =========================================================
   Init
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  renderCases();
  renderPlans();
  renderTestimonials();
  renderFaq();
  initPreloader();
  initNav();
  initReveal();
  initWords();
  initParallax();
  initSolutions();
  initFaq();
  initCaseModal();
  initVideoModal();
  initPlans();
  initWhatsApp();
  $("#year").textContent = new Date().getFullYear();

  fitTexts();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTexts);
  let rT;
  window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(fitTexts, 120); });
});
