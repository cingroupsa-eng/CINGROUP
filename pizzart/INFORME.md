# Informe 2.0: rendimiento y pruebas

## Rendimiento
| | 1.0 | 2.0 |
|---|---|---|
| Archivo único | 5,31 MB | 2,92 MB (−45 %) |
| Descarga inicial, 390 px | 876 KB | 643 KB |
| Imagen principal (LCP), CPU ×4, red local | ~1.250 ms | ~400 a 480 ms |
| Saltos de diseño (CLS) | 0,001 | 0,037 (bueno: menos de 0,1) |

- El peso venía de imágenes en Base64: 74 fotos incrustadas, muchas repetidas, y pizzas SVG completas. Ahora cada foto viaja una vez y el código dibuja las pizzas.
- Fotos recomprimidas en WebP al tamaño en que se ven; las tomadas de la carta de PIZZART quedaron intactas.
- Se eliminó una familia tipográfica (67 KB). GSAP y ScrollTrigger suman unos 45 KB comprimidos.
- El LCP se midió sin latencia de red: en 4G real será mayor.

## Pruebas automáticas (`npm test` y `npm run qa`)
12 pruebas de lógica y un recorrido completo en 360, 375, 390, 393, 430, 820, 1024 y 1440 px (Chromium):
- 122 productos presentes con nombre, descripción y todos sus precios; huella de la carta idéntica a la 1.0.
- Tamaños, extras, cantidades, total, eliminar, persistencia al recargar.
- Delivery exige zona, nombre, dirección y referencia. Retiro no pide ni envía dirección. Cambiar de modalidad conserva el pedido.
- Número correcto por zona (PCC y Ciudad del Este) y texto completo del mensaje.
- Aviso de que el pedido se confirma cuando PIZZART responde.
- Los dos botones de pedido visibles sin desplazar, áreas táctiles de 44 px, sin scroll horizontal, textos ni precios tapados.
- Botón atrás, teclado, movimiento reducido, sin JavaScript, sin errores de consola, archivo único sin internet.

Contraste del texto: 5,5:1 o más; etiqueta "New!" 4,2:1 (texto grande, mínimo 3:1).

## Sin probar
Teléfonos físicos, Safari y Firefox, y el envío real en WhatsApp (la red de trabajo lo bloquea).
