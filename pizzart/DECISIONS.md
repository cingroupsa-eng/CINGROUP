# Decisiones

- **Carpeta aislada `pizzart/`**: el repo contiene otra tienda (Next.js + Supabase). Solo se agregó `pizzart` al `exclude` de su `tsconfig.json`.
- **Vite + TypeScript, sin React**: por eso GSAP y no Framer Motion.
- **La página es la carta**: cada categoría es una sección con dirección propia en vez de "campaña" + "menú" duplicados.
- **Pizzas ilustradas, no stock**: 35 fotos fieles no existen; el dibujo muestra exactamente los ingredientes declarados y permite sumar extras en vivo.
- **Pieza tipográfica** cuando no hay foto que corresponda, en lugar de una foto equivocada.
- **`<dialog>` nativo + history**: foco accesible y el botón atrás del celular cierra la hoja.
- **Archivo único** (`dist/pizzart-demo.html`): permite mostrar la demo sin publicarla.
- **Skills**: en el entorno no hay ninguna de diseño frontend. En el catálogo existen `frontend-design` (Anthropic), `UI Motion Kit` y `audit-suite`; requieren que el usuario las active. No se instaló nada.

## 2.0
- **GSAP solo para lo que depende del scroll** o de coordenadas (vuelo al carrito). Hero, hovers y hojas son CSS: el primer pantallazo no espera al JS.
- **Entradas con IntersectionObserver**, no con posiciones guardadas: saltar a cualquier punto nunca deja contenido invisible.
- **Rojo solo en "New!"** y en acentos; los errores usan un tomate aclarado por contraste.
- **Pedido en dos pasos**: productos y datos. La modalidad vive en la navegación y se cambia sin perder nada. La dirección se guarda, pero nunca se envía en un retiro.
- **Retiro usa las mismas dos zonas de la carta** (PCC y Ciudad del Este). No se inventó dirección ni horario.
- **Precio por línea en el mensaje**, con aviso de que son de enero 2025.
- **Archivo único más liviano**: cada imagen viaja una vez, las pizzas las dibuja el código y solo se incrustan fuentes latinas.
