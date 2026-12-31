---
name: token-saver
description: Trabajar gastando poco contexto en este repo. Usar al empezar o retomar cualquier tarea de varios pasos en pizzart/, o cuando el usuario pida ahorrar tokens.
---

# Token saver

**Antes de leer**
1. Leé `pizzart/CLAUDE.md` y `pizzart/PROJECT_STATE.md`. Son el resumen técnico: no repitas la auditoría que ya contienen.
2. Buscá con `grep -n` y leé solo el tramo que vas a tocar.
3. Nunca abras `dist/`, `backup/`, `package-lock.json`, `src/logo.ts` ni un HTML con Base64: pueden costar cientos de miles de tokens. Para inspeccionarlos, contá o filtrá con un script.

**Mientras trabajás**
- Una fase a la vez; agrupá ediciones y comandos independientes en la misma llamada.
- Reutilizá `card()`, `rail()`, `title()`, `btn`, `glass` y las variables de contexto antes de crear algo nuevo.
- Sin dependencias nuevas si CSS o GSAP (ya incluido) lo resuelven.
- Limitá la salida: `| grep -E "error|FALLA"`, `| cut -c1-300`.
- Para revisar diseño, juntá varias capturas en una sola imagen.

**Al verificar**
- Solo datos o precios: `npm test`.
- Interacción, estilos o textos: `npm run build` y `npm run qa` (menos de un minuto; imprime solo fallas).
- No vuelvas a correr lo que ya pasó si no cambió nada que lo afecte.

**Video (`pizzart/video/`)**
- No regeneres lo que ya funciona: volvé a filmar solo el clip afectado y a revelar solo el rango (`render.mjs h <carpeta> 600-839`).
- Probá con cuadros sueltos (`"3.4,22.9,45.5"`) y mirá una sola hoja de contactos antes de revelar todo.

**Al cerrar**
- Actualizá el resumen y `DECISIONS.md` si cambió la arquitectura, una decisión o un dato pendiente. Una línea alcanza.
- Respondé con resultado, pruebas y pendientes, sin narrar el proceso.
