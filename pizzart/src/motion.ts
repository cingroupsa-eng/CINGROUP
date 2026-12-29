/**
 * Movimiento. GSAP + ScrollTrigger para lo que depende del scroll; el resto (hero, hovers, hojas) es CSS.
 * Regla: el contenido nunca depende de esto para verse. Sin JS o con movimiento reducido, todo queda estático.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** La foto del producto vuela hasta el pedido. */
export function flyToCart(from: Element) {
  if (calm()) return;
  const bag = [...document.querySelectorAll<HTMLElement>(".bagb")].find((b) => b.offsetWidth), a = from.getBoundingClientRect();
  if (!bag || !a.width) return;
  const b = bag.getBoundingClientRect(), s = Math.min(a.width, a.height, 150), ghost = from.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("class"); ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, { position: "fixed", zIndex: "60", left: `${a.left + (a.width - s) / 2}px`, top: `${a.top + (a.height - s) / 2}px`, width: `${s}px`, height: `${s}px`, objectFit: "contain", pointerEvents: "none" });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { x: dx, duration: 0.62, ease: "power1.in" }, 0)
    .to(ghost, { y: dy, duration: 0.62, ease: "back.in(1.4)" }, 0)
    .to(ghost, { scale: 0.16, rotate: 200, duration: 0.62, ease: "power2.in" }, 0)
    .to(ghost, { opacity: 0, duration: 0.12 }, 0.52);
}

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = gsap.matchMedia(), all = (s: string) => gsap.utils.toArray<HTMLElement>(s);

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Hero: parallax moderado al salir
    gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
      .to(".hero-media img", { yPercent: 12, scale: 1.08, ease: "none" }, 0)
      .to(".hero-copy", { y: -50, opacity: 0.25, ease: "none" }, 0);

    // Entradas con IntersectionObserver: aunque se salte a cualquier punto, nada queda invisible.
    const below = (e: Element) => e.getBoundingClientRect().top > innerHeight && !e.closest("dialog");
    const enter = new IntersectionObserver((es) => {
      const now = es.filter((e) => e.isIntersecting).map((e) => (enter.unobserve(e.target), e.target as HTMLElement));
      now.filter((e) => e.matches(".ttl")).forEach((t) => gsap.to(t.querySelectorAll(".ln > span"), { yPercent: 0, rotate: 0, duration: 0.9, ease: "power4.out", stagger: 0.09, clearProps: "transform" }));
      const cards = now.filter((e) => !e.matches(".ttl"));
      if (cards.length) gsap.to(cards, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.06, clearProps: "transform,opacity" });
    }, { rootMargin: "99999px 0px 60px 0px" });
    // Titulares: cada línea sube desde su máscara
    all(".ttl:not(h1)").filter(below).forEach((t) => { gsap.set(t.querySelectorAll(".ln > span"), { yPercent: 112, rotate: 4 }); enter.observe(t); });
    // Tarjetas: entrada escalonada
    all(".card:not(.poster), .cat, .zone, .ticket").filter(below).forEach((c) => { gsap.set(c, { opacity: 0, y: 44 }); enter.observe(c); });

    // Fotos grandes: se descubren con recorte
    gsap.from(".bigph", { clipPath: "inset(18% 12% 18% 12% round 40px)", scale: 1.15, ease: "none", scrollTrigger: { trigger: ".bleed", start: "top bottom", end: "top 20%", scrub: true } });

    // Productos que sobresalen: flotan con el scroll
    all(".stage .star").forEach((s) => gsap.fromTo(s, { y: 60, rotate: "-=7" }, { y: -46, rotate: "+=12", ease: "none", scrollTrigger: { trigger: s.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } }));
    gsap.fromTo(".pie", { xPercent: 24, rotate: 50 }, { xPercent: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: ".bite-s", start: "top bottom", end: "top 25%", scrub: 0.6 } });
    gsap.from(".pola figure", { y: 130, rotate: 0, opacity: 0, duration: 0.8, ease: "back.out(1.5)", stagger: 0.12, clearProps: "all", scrollTrigger: { trigger: ".pola", start: "top 88%", once: true } });

    // Footer: se revela desde abajo
    gsap.from(".foot-in", { yPercent: -28, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });
    return () => enter.disconnect();
  });

  // Escritorio: las VIP recorren la pantalla en horizontal mientras se baja
  mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1000px) and (min-height: 640px) and (pointer: fine)", () => {
    const sec = document.querySelector<HTMLElement>(".vip")!, rail = sec.querySelector<HTMLElement>(".rail")!;
    sec.classList.add("pinned");
    const dist = () => rail.scrollWidth - innerWidth;
    const tw = gsap.to(rail, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: ".vip-in", scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 } });
    // Con teclado: el foco lleva el scroll hasta la tarjeta
    const focus = (e: FocusEvent) => {
      const c = (e.target as HTMLElement).closest<HTMLElement>(".card"), st = tw.scrollTrigger!;
      if (!c || !(e.target as HTMLElement).matches(":focus-visible")) return;
      rail.scrollLeft = 0; sec.scrollLeft = 0;
      scrollTo({ top: st.start + Math.min(1, Math.max(0, (c.offsetLeft - innerWidth * 0.3) / dist())) * (st.end - st.start), behavior: "instant" });
    };
    rail.addEventListener("focusin", focus);
    return () => { sec.classList.remove("pinned"); rail.removeEventListener("focusin", focus); };
  });

  // Botones magnéticos: solo con mouse
  mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
    const off = all(".mag").map((b) => {
      const x = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
      const mv = (e: PointerEvent) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.14); y((e.clientY - r.top - r.height / 2) * 0.25); }, out = () => { x(0); y(0); };
      b.addEventListener("pointermove", mv); b.addEventListener("pointerleave", out);
      return () => { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerleave", out); };
    });
    return () => off.forEach((f) => f());
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
