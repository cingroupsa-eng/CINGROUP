/** Plantillas HTML puras: corren en build (prerender) y en el navegador (búsqueda, fichas). */
import { PRODUCTS, SECTIONS, PIZZA_EXTRAS, BURGER_EXTRAS, SAUCES, PRICE_NOTE, inSub, byId, type Product } from "./menu.ts";
import { ZONES, gs, waLink } from "./cart.ts";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logo.ts";

export const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export const logo = (cls = "") => `<svg class="logo ${cls}" viewBox="${LOGO_VIEWBOX}" role="img" aria-label="PIZZART"><path d="${LOGO_PATH}" fill="currentColor" fill-rule="evenodd"/></svg>`;

const I: Record<string, string> = {
  bag: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z"/>',
  menu: '<path d="M12 3 21 20c-6 2-12 2-18 0L12 3Z"/><path d="M12 10v.01M9 16v.01M15 15v.01" stroke-width="3"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bagout: '<path d="M4 9h16l-1 11H5L4 9Z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/><path d="m9 15 2 2 4-4"/>',
  moto: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l2-7h-3M17 10l1 4M4 11h5l2 6M14 6h3l1 4"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  down: '<path d="M12 4v16M6 14l6 6 6-6"/>',
  minus: '<path d="M5 12h14"/>',
};
export const icon = (n: string) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
export const wa = `<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.9 5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.200-1.100l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.600-6.100c-.3-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.2-.4.2-.4.7-1.300.1-.200 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.9.9-1 2.100-.3 3.500a10 10 0 0 0 4.300 4.200c2.200.9 2.700.8 3.500.7.600-.1 1.500-.6 1.700-1.200.2-.600.2-1.100.1-1.200l-.5-.2Z"/></svg>`;

const img = (name: string, alt: string, cls = "", x = 'loading="lazy"') => `<img src="img/${name}.webp" alt="${esc(alt)}" class="${cls}" ${x} decoding="async">`;

const title = (lines: string, cls: string, tag = "h2", x = "") => `<${tag} class="${cls} ttl" ${x}>${lines.split("|").map((l) => `<span class="ln"><span>${l}</span></span>`).join(" ")}</${tag}>`;
/** Selector de modalidad: siempre visible en la navegación. */
export const seg = (cls = "") => `<div class="seg ${cls}" role="group" aria-label="Modalidad del pedido"><button data-mode="retiro" aria-pressed="false">Retiro</button><button data-mode="delivery" aria-pressed="false">Delivery</button></div>`;
const modeBtns = (a = "gold", b = "glass") => `<div class="modes"><button class="btn ${a} mag" data-start="retiro">${icon("bagout")}<span>Hacer pedido para retirar</span></button><button class="btn ${b} mag" data-start="delivery">${icon("moto")}<span>Hacer pedido delivery</span></button></div>`;

/** Imagen del producto: pizza ilustrada, recorte, foto o pieza tipográfica si aún no hay foto fiel. */
export function pic(p: Product): string {
  const alt = p.tops ? `Ilustración de ${p.name} con sus ingredientes` : p.real ? `${p.name}, foto de la carta de PIZZART` : `${p.name}, imagen de referencia`;
  if (p.tops) return `<img class="pz" data-pz="${p.id}" src="img/pz/${p.id}.svg" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  if (p.img) return img(p.img, alt, p.imgKind === "photo" ? "ph" : "cut");
  return `<span class="word" aria-hidden="true" style="--w:${Math.max(4, ...p.name.split(" ").map((w) => w.length))};--l:${p.name.split(" ").length + 0.3}"><b>${esc(p.name)}</b></span>`;
}
const num = (k: number) => gs(k).slice(4);
export function price(p: Product): string {
  const s = p.groups?.find((g) => g.mode === "size");
  return s ? `<span class="price two">${s.choices.map((ch) => `<span><small>${({ Mediana: "Med.", Grande: "Gde." } as Record<string, string>)[ch.label] ?? ch.label}</small> ${num(ch.price)}</span>`).join("")}</span>` : `<span class="price">${num(p.price)}</span>`;
}
const flags = (p: Product) => (p.isNew ? `<span class="new">New!</span>` : "") + (p.hot ? `<span class="hot">Picante</span>` : "");
const addBtn = (p: Product) => `<button class="add" data-add="${p.id}" aria-label="Agregar ${esc(p.name)}">${icon("plus")}</button>`;

export const card = (p: Product, kind = "tile") => `<article class="card ${kind}" data-card="${p.id}">
<div class="pic ${p.img || p.tops ? p.imgKind ?? "" : "txt"}">${pic(p)}${flags(p)}<span class="n" aria-hidden="true"></span></div>
<div class="info"><h4><button data-open="${p.id}">${esc(p.name)}</button></h4>${p.desc ? `<p>${esc(p.desc)}</p>` : ""}<div class="buy">${price(p)}${addBtn(p)}</div></div></article>`;
const line = (p: Product) => `<li class="line" data-card="${p.id}"><span>${esc(p.name)}</span><i></i>${price(p)}${addBtn(p)}</li>`;
const cards = (ps: Product[], cls = "grid", kind = "tile") => `<div class="${cls}">${ps.map((p) => card(p, kind)).join("")}</div>`;
const rail = (ps: Product[], label: string) => `<div class="rail" tabindex="0" role="region" aria-label="${label}">${ps.map((p) => card(p, "poster")).join("")}</div>`;
const extras = (title: string, gsx: { label: string; choices: { label: string; price: number }[] }[], hint: string) =>
  `<aside class="ticket"><h3>${title}</h3><dl>${gsx.flatMap((g) => {
    const by = new Map<number, string[]>(); g.choices.forEach((ch) => by.set(ch.price, [...(by.get(ch.price) ?? []), ch.label]));
    return [...by].map(([pr, ls]) => `<div><dt>${by.size > 1 && ls.length === 1 ? ls[0] : g.label}</dt><dd>${by.size > 1 && ls.length === 1 ? "" : ls.join(", ")} <b>+${num(pr)}</b></dd></div>`);
  }).join("")}</dl><p>${hint}</p></aside>`;

const papel = `<svg class="papel" viewBox="0 0 2400 34" aria-hidden="true">${Array.from({ length: 60 }, (_, i) => `<g transform="translate(${i * 40} ${i % 2 ? 1 : 0})"><path fill-rule="evenodd" d="M1 0H39V24l-4.700 5-4.700-5-4.800 5-4.800-5-4.800 5-4.700-5-4.800 5L1 24ZM20 6l3 4 4-1-1 4 3 3-4 1-1 4-4-2-4 2-1-4-4-1 3-3-1-4 4 1ZM6 5h4v4H6ZM30 5h4v4h-4ZM6 17h4v4H6ZM30 17h4v4h-4Z"/></g>`).join("")}</svg>`;
const n = (id: string) => PRODUCTS.filter((p) => p.section === id).length;
const pick = (...ids: string[]) => ids.map((i) => byId.get(i)!);

export function renderPage(): string {
  const order = ["pizzas", "burgers", "sandwiches", "texmex", "entradas", "salads", "specials", "postres", "bebidas"].map((id) => SECTIONS.find((s) => s.id === id)!);
  const sweets = PRODUCTS.filter((p) => p.section === "postres"), brownie = "postres-brownie-helado";
  return `
<a class="skip" href="#carta">Ir a la carta</a>
<header class="top glass">
  <a href="#inicio" class="brand" aria-label="PIZZART, inicio">${logo()}</a>
  <nav class="links" aria-label="Principal"><a href="#carta">Carta</a><a href="#nuevo">Nuevo</a><a href="#pedir">Cómo pedir</a><a href="#redes">Redes</a></nav>
  ${seg()}
  <button class="ib" data-dialog="menu" aria-label="Buscar en la carta">${icon("search")}</button>
  <button class="ib bagb" data-dialog="cart" aria-label="Abrir pedido">${icon("bag")}<b class="count" hidden></b></button>
</header>
<main>
<section class="hero" id="inicio">
  <div class="hero-media"><img src="img/hero.webp" srcset="img/hero-m.webp 1080w, img/hero.webp 1800w" sizes="(max-width: 700px) 165vw, 100vw" alt="Pizza recién salida del horno a leña, imagen de referencia" fetchpriority="high" width="1800" height="1118"><i class="fire"></i></div>
  <div class="embers" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i * 0.9).toFixed(1)}s;--t:${5 + (i % 4)}s"></i>`).join("")}</div>
  <div class="hero-copy">
    ${title("Mordé|sin miedo", "", "h1")}
    <p class="lead">Pizza, burgers y tex-mex. Tu próximo antojo empieza acá.</p>
    ${modeBtns()}
    <a class="discover" href="#carta">Descubrí la carta ${icon("down")}</a>
  </div>
</section>

<section class="cats-s" id="carta">
  <div class="head">${title("¿Qué se te|antoja?", "xl")}<p>${PRODUCTS.length} opciones, de la focaccia al brownie. Entrá por donde te llame.</p></div>
  <div class="collage">${SECTIONS.map((s) => `<a href="#${s.id}" class="cat c-${s.id}">${img(s.img, "")}<strong>${s.label}</strong><small>${n(s.id)} opciones</small></a>`).join("")}</div>
</section>

<section class="picks" aria-labelledby="t-picks">
  <div class="head">${title("Para ir|con todo", "xl", "h2", 'id="t-picks"')}</div>
  <div class="bento">${pick("burgers-animal-burger", "pizza-pizzart", "texmex-tacos-de-pollo", "specials-spaghetti-con-camarones", "postres-volcan-helado").map((p) => card(p, "feat")).join("")}</div>
</section>

<section class="bite-s cream" id="mordela">
  <div class="bite-copy">${title("Dale,|mordela", "xl")}<p id="bitemsg" role="status">Tocá la pizza. No se ofende.</p><button class="btn dark" data-open="pizza-pepperoni">Pedir la Pepperoni</button></div>
  <div class="pie"><button class="spin" id="bite" aria-label="Darle un mordisco a la pizza">
    <svg viewBox="0 0 1000 1000" aria-hidden="true"><defs><mask id="bm"><rect width="1000" height="1000" fill="#fff"/><g id="bites" fill="#000"></g></mask></defs><image id="pep" data-lazy="img/pepperoni.webp" width="1000" height="1000" mask="url(#bm)"/></svg>
  </button></div>
</section>

<section class="news" id="nuevo" aria-label="Nuevos lanzamientos">
  <div class="head">${title("Nuevo en|la carta", "xl")}</div>
  ${rail(pick("sandwiches-crispy-chicken-sandwich", "texmex-loaded-beef-nachos", "salads-chicken-caesar-wrap", "pizza-capricciosa", "sandwiches-spicy-crispy-chicken-sandwich", "postres-flan-con-dulce-de-leche"), "Nuevos lanzamientos")}
</section>

<div class="carta">
<nav class="chips" aria-label="Categorías de la carta"><div class="glass"><i class="pill" aria-hidden="true"></i>${order.map((s) => `<a href="#${s.id}">${s.label}</a>`).join("")}</div></nav>

<section class="sec vip" id="pizzas"><div class="vip-in">
  <div class="head">${title("Very|important|pizzas", "xl")}<p>Las VIP de la casa, dibujadas con lo que llevan. Si sumás un extra, lo ves caer arriba.</p></div>
  ${rail(inSub("pizzas", "vip"), "Pizzas VIP")}
</div></section>
<section class="sec cream" id="clasicas">
  <div class="head">${title("Pizzas &|calzones", "xl")}<p>Mediana o grande, como pizza o como calzón.</p></div>
  ${cards(inSub("pizzas", "clasicas"))}
  ${extras("Extras de pizza", PIZZA_EXTRAS, "Se suman desde la ficha de cada pizza.")}
</section>

<section class="sec gold" id="burgers">
  <div class="stage">${title("Bur|gers", "xxl")}${img("smash", "Hamburguesa doble smash, imagen de referencia", "star")}<p class="shout">¡Todas las hamburguesas podés pedir en versión smash!</p></div>
  ${cards(inSub("burgers", "burgers"), "rows", "wide")}
  <div class="pair">${extras("Extras de burgers", [BURGER_EXTRAS], "Se suman desde la ficha de cada burger.")}${extras("Salsas extra", [SAUCES], "Disponibles en burgers y sandwiches.")}</div>
</section>

<section class="sec" id="sandwiches">
  <div class="head">${title("Entre|panes", "xl")}</div>
  <h3 class="tag">Chicken sandwiches</h3>${cards(inSub("sandwiches", "chicken"), "trio")}
  <h3 class="tag">Pulled beef, lomito y picanha</h3>${cards(inSub("sandwiches", "beef"))}
</section>

<section class="sec" id="texmex">
  <div class="bleed">${img("tbig", "Tacos con cilantro, imagen de referencia", "bigph")}${papel}${title("Tex|Mex", "xxl")}</div>
  <h3 class="tag">Tacos: 4 por porción</h3>${rail(inSub("texmex", "tacos"), "Tacos")}
  <h3 class="tag">Quesadillas y más</h3>${cards([...inSub("texmex", "mas"), ...inSub("texmex", "share")])}
</section>

<section class="sec cream" id="entradas">
  <div class="stage fries">${title("Picá algo|primero", "xl")}${img("fbasket", "Canasta de papas fritas, imagen de referencia", "star")}</div>
  <h3 class="tag">Sides</h3>${cards(inSub("entradas", "sides"))}
  <h3 class="tag">Starters</h3>${cards(inSub("entradas", "starters"))}
</section>
<section class="sec graph share">
  <div class="head">${title("Big enough|to share", "xl")}</div>
  ${cards(inSub("entradas", "share"), "trio")}
</section>

<section class="sec basil" id="salads">
  <div class="stage wrapst">${title("Fresh|salads|& wraps", "xl")}${img("wrap", "Wraps cortados al medio, imagen de referencia", "star")}</div>
  ${cards([...inSub("salads", "wraps"), ...inSub("salads", "salads")])}
</section>

<section class="sec" id="specials">
  <div class="stage">${title("PIZZART|specials", "xl")}${img("steak", "Carne grillada con papas, imagen de referencia", "star")}</div>
  <h3 class="tag">Grilled, con side incluido</h3>${cards(inSub("specials", "grilled"), "trio")}
  <h3 class="tag">Chef's specials</h3>${cards(inSub("specials", "chef"))}
  <h3 class="tag">Kid's corner</h3>${cards(inSub("specials", "kids"), "trio")}
</section>

<section class="sec cream" id="postres">
  <div class="stage sweet">${title("Guardá|lugar", "xl")}${img("oreo", "Copa de helado con galletitas, imagen de referencia", "star")}</div>
  <div class="grid sweets">${card(byId.get(brownie)!, "feat")}${sweets.filter((p) => p.id !== brownie).map((p) => card(p)).join("")}</div>
</section>

<section class="sec" id="bebidas">
  <div class="stage beer">${title("Algo|bien|frío", "xl")}${img("beer", "Jarra de cerveza helada, imagen de referencia", "star")}</div>
  <div class="pair"><div><h3 class="tag">Cervezas</h3><ul class="lines">${inSub("bebidas", "cervezas").map(line).join("")}</ul></div>
  <div><h3 class="tag">Sin alcohol</h3><ul class="lines">${inSub("bebidas", "sin").map(line).join("")}</ul></div></div>
</section>
</div>

<section class="order gold" id="pedir">
  ${title("Retirás o|te lo llevan", "xl")}
  <p class="lead2">Elegís, dejás tus datos y WhatsApp se abre con el pedido ya escrito.</p>
  ${modeBtns("dark", "edge")}
  <div class="zones">${(["PCC", "CDE"] as const).map((z) => `<div class="zone"><h3>${ZONES[z].label}</h3><a class="tel" href="tel:+${ZONES[z].wa}">${ZONES[z].display}</a><a class="btn gold" href="${waLink(z)}" target="_blank" rel="noopener">${wa} Escribir</a></div>`).join("")}</div>
  <p class="fine">El pedido queda confirmado cuando PIZZART te responde. Cobertura, costo y tiempo de entrega se confirman por WhatsApp. ${PRICE_NOTE}</p>
</section>

<section class="social" id="redes">
  <h2 class="handle"><a href="https://www.instagram.com/pizzartpy/" target="_blank" rel="noopener">@pizzartpy</a></h2>
  <div class="pola">${[["r-a", "Tacos y papas servidos en tabla"], ["r-b", "Pizzas sobre la mesa"], ["r-c", "Picada con cervezas"]].map(([f, a]) => `<figure>${img(f, a + ", foto de la carta de PIZZART")}</figure>`).join("")}</div>
  <div class="cta"><a class="btn gold" href="https://www.instagram.com/pizzartpy/" target="_blank" rel="noopener">Instagram</a><a class="btn glass" href="https://www.facebook.com/pizzartpy/" target="_blank" rel="noopener">Facebook</a></div>
</section>
</main>

<footer class="foot"><div class="foot-in">
  ${logo("big")}
  <nav aria-label="Pie de página">${SECTIONS.map((s) => `<a href="#${s.id}">${s.label}</a>`).join("")}</nav>
  <div class="fz"><p>PCC <a href="${waLink("PCC")}" target="_blank" rel="noopener">${ZONES.PCC.display}</a></p><p>Ciudad del Este <a href="${waLink("CDE")}" target="_blank" rel="noopener">${ZONES.CDE.display}</a></p></div>
  <p class="fine">Demo privada de propuesta. ${PRICE_NOTE} Las fotos son de referencia, salvo las tomadas de la carta original.</p>
  <p class="cin">Experiencia digital por <b>CINGROUP</b></p>
</div></footer>

<nav class="bar glass" aria-label="Accesos rápidos">
  <a href="#inicio">${icon("home")}Inicio</a>
  <button data-dialog="menu">${icon("menu")}Menú</button>
  <button data-dialog="cart" class="bagb">${icon("bag")}<span class="bl">Pedido</span><b class="count" hidden></b></button>
  <button data-dialog="zone">${wa}WhatsApp</button>
</nav>
<div class="toast glass" role="status" aria-live="polite"></div>

<dialog id="d-product" class="sheet" aria-labelledby="pt"></dialog>
<dialog id="d-menu" class="sheet full" aria-label="Menú y búsqueda">
  <div class="dh"><label class="find">${icon("search")}<input id="q" type="search" placeholder="Bacon, tacos, rúcula…" aria-label="Buscar en la carta" autocomplete="off"></label><button class="ib" data-close aria-label="Cerrar">${icon("x")}</button></div>
  <div class="db"><div id="results" aria-live="polite"></div><nav class="biglinks" aria-label="Categorías">${SECTIONS.map((s) => `<a href="#${s.id}">${s.label}</a>`).join("")}</nav></div>
</dialog>
<dialog id="d-cart" class="sheet drawer" aria-labelledby="ct"></dialog>
<dialog id="d-zone" class="sheet small" aria-labelledby="zt">
  <div class="dh"><h2 id="zt">¿A quién le escribís?</h2><button class="ib" data-close aria-label="Cerrar">${icon("x")}</button></div>
  <div class="db zones">${(["PCC", "CDE"] as const).map((z) => `<a class="zone" href="${waLink(z)}" target="_blank" rel="noopener"><h3>${ZONES[z].label}</h3><span class="tel">${ZONES[z].display}</span></a>`).join("")}</div>
</dialog>`;
}

export function renderHead(): string {
  const title = "PIZZART | Pizzas, burgers y tex-mex en Ciudad del Este";
  const desc = "La carta completa de PIZZART: pizzas y calzones, burgers, tacos, ensaladas y postres. Armá tu pedido y envialo por WhatsApp en Ciudad del Este y PCC.";
  // Solo datos verificados en la carta: sin dirección, horarios ni valoraciones.
  const ld = {
    "@context": "https://schema.org", "@type": "Restaurant", name: "PIZZART", foundingDate: "2016",
    servesCuisine: ["Pizza", "Burgers", "Tex-Mex"], areaServed: "Ciudad del Este, Paraguay",
    telephone: ["+595983780525", "+595983213010"],
    sameAs: ["https://www.instagram.com/pizzartpy/", "https://www.facebook.com/pizzartpy/"],
  };
  return `<title>${title}</title>
<meta name="description" content="${desc}">
<!-- Demo privada: quitar noindex al publicar -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#171717">
<meta property="og:type" content="website"><meta property="og:locale" content="es_PY">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="og.jpg">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="img/hero.webp" imagesrcset="img/hero-m.webp 1080w, img/hero.webp 1800w" imagesizes="(max-width: 700px) 165vw, 100vw" fetchpriority="high">
<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}
