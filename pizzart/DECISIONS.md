# Decisiones

- **Carpeta aislada `pizzart/`**: el repo contiene otra tienda (Next.js + Supabase). Solo se agregó `pizzart` al `exclude` de su `tsconfig.json`.
- **Sin framework ni librerías de animación**: 15 KB de JS comprimido alcanzan. React, GSAP y Framer no aportaban nada que CSS no resuelva acá.
- **La página es la carta**: cada categoría es una sección con dirección propia en vez de "campaña" + "menú" duplicados.
- **Pizzas ilustradas, no stock**: 35 fotos fieles no existen; el dibujo muestra exactamente los ingredientes declarados y permite sumar extras en vivo.
- **Pieza tipográfica** cuando no hay foto que corresponda, en lugar de una foto equivocada.
- **`<dialog>` nativo + history**: foco accesible y el botón atrás del celular cierra la hoja.
- **Archivo único** (`dist/pizzart-demo.html`): permite mostrar la demo sin publicarla.
- **Skills**: en el entorno no hay ninguna de diseño frontend. En el catálogo existen `frontend-design` (Anthropic), `UI Motion Kit` y `audit-suite`; requieren que el usuario las active. No se instaló nada.
