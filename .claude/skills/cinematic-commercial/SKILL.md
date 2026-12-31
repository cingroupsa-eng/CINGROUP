---
name: cinematic-commercial
description: Producir o editar comerciales de productos digitales filmando la interfaz real (Playwright + GSAP/CSS 3D + FFmpeg + audio sintetizado). Usar al crear, cambiar o adaptar videos de PIZZART o de otra web de CINGROUP.
---

# Comercial cinematográfico de interfaz

Pipeline listo en `pizzart/video/` (ver su `README.md`). Leé también `token-saver` y `pizzart-design-system`.

## Honestidad primero
- Todo lo que se ve dentro de una pantalla se filma de la web real con `capture.mjs`. Nada dibujado a mano.
- Datos de ejemplo evidentes (Ana, Calle Ejemplo 123). Nunca un pedido "confirmado", un tiempo de entrega ni una promoción inventada.
- Antes de filmar, congelá una copia del sitio construido.

## Narración
- Una idea por escena y una frase de 2 a 6 palabras. La frase dice el beneficio; la pantalla lo demuestra al mismo tiempo.
- Gancho antes del segundo 3. El producto (la comida) abre y cierra; la interfaz vive en el medio.
- Pedido real completo: elegir, personalizar, carrito, datos, WhatsApp. El espectador debe poder seguirlo sin audio.

## Composición y luz
- Fondo carbón, una sola fuente cálida que se desplaza despacio, brasas con profundidad y viñeta leve.
- Tres planos: objeto desenfocado adelante, pantalla nítida, comida desenfocada atrás.
- Dispositivos con espesor real (capas en Z), filo iluminado y un reflejo que se mueve con la cámara. Inclinación final de 5 a 25 grados: más deforma.
- La pantalla ocupa al menos la mitad del cuadro cuando hay que leerla. Acercate a lo que se toca.

## Ritmo y cámara
- Música a 120 BPM: cortá en segundos enteros (caen en pulso). Escena de 5 a 8 s; dentro, un cambio de cámara cada 1,2 a 2,5 s.
- Entrada `expo.out`, reencuadre `power3.inOut`, salida `power3.in`. Nunca quieto del todo: deriva lenta entre movimientos.
- La salida de una escena y la entrada de la siguiente van en la misma dirección, con desenfoque de movimiento (sub-instantes en `FAST` de `render.mjs`).

## Tipografía
- Big Shoulders 900 en mayúsculas, 130 px o más; una parte en dorado. Cada línea sube desde una máscara.
- Sobre interfaz, siempre con un degradado oscuro debajo. Nada de texto sobre el halo claro.

## Vertical 9:16
- Se recompone, no se recorta: titular arriba, dispositivo abajo, recorridos verticales y rodaje móvil en lugar del de escritorio.
- Texto entre 180 y 1500 px de alto: el resto lo tapan los controles de Reels y Estados.

## Sonido
- Original, sintetizado en `audio.py`. Intro grave, batería al entrar la web, capas que se suman, golpe final y cola.
- Toques, ingredientes y carrito suenan en el instante exacto: salen de los toques filmados (`cues.json`).
- Máster a -14 LUFS, pico real -1,5 dB.

## Control antes de entregar
Hoja de contactos de cuadros cada 1 s en ambos formatos; duración, 30 fps, resolución, H.264 yuv420p y AAC con `ffprobe`; decodificación completa sin errores; sin tramos congelados ni negros intermedios; ortografía; volumen.
