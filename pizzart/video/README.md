# Comercial: cómo se produce

1. `npm run build` y copiar `dist/` a `<obra>/site`; servirlo en el puerto 4181.
2. **Rodaje:** `SITE=http://127.0.0.1:4181/ OUT=<obra> node capture.mjs d-hero d-order m-hero m-order m-tour m-retiro m-delivery fijas-d fijas-m`
3. **Set:** servir en el puerto 4182 una carpeta con `film.html`, `film.js`, `clips/`, `stills/`, `cut/` (recortes PNG), `gsap/gsap.min.js`, `font/disp.woff2`, `font/body.woff2` y `logo.js` (de `src/logo.ts` sin tipos). La pizza del eclipse pasa antes por `pizza_edge.py`.
4. **Revelado:** `node render.mjs h <cuadros>` y `node render.mjs v <cuadros>`; se puede cortar y retomar.
5. **Laboratorio:** `./finish.sh <cuadros> salida.mp4 <python con numpy, scipy y pillow>`

Requiere Playwright y FFmpeg. Los MP4 y los cuadros no se guardan en el repo.

**Por qué no Remotion:** exige React y puede requerir licencia paga según el tamaño de la empresa; Playwright, GSAP y FFmpeg ya estaban y dan control por cuadro. After Effects no está disponible en este entorno.
