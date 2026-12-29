# PIZZART: demo privada (CINGROUP)

Proyecto aislado dentro del repo. No comparte nada con la tienda Next.js de la raíz: no la toques desde acá.

**Comandos** (dentro de `pizzart/`): `npm i` · `npm run dev` · `npm run build` (genera `dist/` y `dist/pizzart-demo.html`, un solo archivo) · `npm test` · `npm run qa` (con `npm run preview -- --port 4173` abierto; necesita Playwright).

**Stack:** Vite + TypeScript, con GSAP + ScrollTrigger empaquetados (única librería). El HTML se prerenderiza en build.

| Archivo | Qué hay |
|---|---|
| `src/menu.ts` | Única fuente de productos, precios (en miles de Gs.), variantes y extras |
| `src/cart.ts` | Lógica pura: precios, líneas, mensaje y enlaces de WhatsApp (testeada) |
| `src/pizza.ts` | Ilustrador SVG de pizzas por ingredientes |
| `src/render.ts` | Plantillas HTML y `<head>` / SEO |
| `src/main.ts` | Interacción: diálogos, ficha, pedido, búsqueda, mordiscos |
| `src/motion.ts` | GSAP: parallax, entradas, VIP horizontal, vuelo al carrito, botones magnéticos |
| `src/style.css` | Todo el CSS, mobile-first (700 px tablet, 1000 px desktop) |

**Reglas**
- No inventar productos, precios, promos, horarios, dirección, cobertura ni tiempos.
- Nunca decir que un pedido fue recibido o confirmado: solo se prepara el mensaje.
- Todo texto dinámico pasa por `esc()`. Voseo paraguayo.
- `noindex` hasta que PIZZART apruebe publicar.
- Toda la carta está protegida por `tests/carta.sha256`: si un cambio de precio es intencional, actualizá esa huella.
- Skills locales: `.claude/skills/token-saver` y `.claude/skills/pizzart-design-system` (raíz del repo).
- Leé primero `PROJECT_STATE.md`; el resto, solo si hace falta.
