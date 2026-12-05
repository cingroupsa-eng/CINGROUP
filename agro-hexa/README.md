# Agro Hexa — Sitio web

Sitio estático (HTML + CSS + JS puro, **sin build ni dependencias**). Es independiente del resto del repositorio.

```
agro-hexa/
├── index.html        # Estructura y textos de todas las secciones
├── css/styles.css    # Diseño (paleta y tipografía en :root)
├── js/main.js        # CONFIG + datos (casos, planes, testimonios, FAQ) + interacciones
└── img/              # logo.svg, favicon.svg, fallback.svg (imagen de respaldo)
```

## Cómo ejecutarlo
- **Directo:** doble clic en `index.html` (funciona con `file://`).
- **Servidor local (recomendado):** `npx serve agro-hexa` o `python3 -m http.server -d agro-hexa 8080` → http://localhost:8080
- **Publicar:** subir la carpeta tal cual a Netlify, Vercel, GitHub Pages o cualquier hosting estático.

## Personalización antes de presentarlo al cliente
Todo lo editable está al inicio de `js/main.js`:

| Qué | Dónde |
|---|---|
| Número de WhatsApp | `CONFIG.WHATSAPP_NUMBER` (solo dígitos, con código de país, ej. `595981123456`) y `CONFIG.WHATSAPP_LABEL` |
| Precios | `PLANS[].price` (precio por zafra). El anual se calcula solo: `price × ZAFRAS_PER_YEAR × (1 − ANNUAL_DISCOUNT)` |
| Moneda / descuento | `CONFIG.CURRENCY`, `CONFIG.ANNUAL_DISCOUNT` |
| Video real | `CONFIG.VIDEO_EMBED_URL` (embed de YouTube/Vimeo). Vacío = recorrido de fotos animado |
| Casos, testimonios, FAQ | arreglos `CASES`, `TESTIMONIALS`, `FAQ` |
| Métricas del hero, manifiesto, bloque oscuro y equipo | `index.html` (atributos `data-to`, `data-prefix`, `data-suffix` de los contadores) |
| Email / Instagram / dominio | `index.html` (sección contacto y footer) |
| Colores y fuentes | variables en `:root` de `css/styles.css` |

> ⚠️ **Contenido de ejemplo:** los casos, testimonios, nombres, métricas y precios son **verosímiles pero ficticios**. Reemplazalos por datos reales y con autorización de los clientes antes de publicar.

## Imágenes
Se usan fotos de Unsplash (licencia libre). Cada `<img>` tiene `onerror` que cambia a `img/fallback.svg`, y cada contenedor tiene ese mismo SVG como fondo, así que nunca queda un hueco vacío. Para producción conviene descargar las fotos definitivas (o las propias de Agro Hexa) a `img/` y cambiar las URLs.
