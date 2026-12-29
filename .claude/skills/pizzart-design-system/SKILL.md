---
name: pizzart-design-system
description: Sistema visual "PIZZART Urban Italian" (colores, tipografía, componentes, movimiento, responsive). Usar antes de crear o modificar cualquier pantalla, componente o estilo en pizzart/.
---

# PIZZART Urban Italian

Todo vive en `pizzart/src/style.css`. No escribas colores sueltos: usá las variables.

## Color
| Variable | Hex | Uso |
|---|---|---|
| `--carbon` | #171717 | Base. Fondo por defecto |
| `--gold` | #F5B82E | Acción y marca: botones, activo, titulares sobre negro |
| `--cream` | #F4EBDD | Texto sobre negro y secciones de descanso |
| `--tomato` | #D94B35 | **Solo** "New!", promociones reales y acentos. Nunca botones |
| `--basil` / `--basil-d` | #52745B / #34503C | Frescos y estados positivos |
| `--graphite` | #292929 | Fondo alternativo |
| `--ember` | #FF9D86 | Texto de error sobre negro |

Una sección cambia de mundo con una clase: `.cream`, `.gold`, `.graph`, `.basil`. Cada una redefine `--bg --ink --mut --line --acc --tile --btn --btn-i`; los componentes solo leen esas. No pongas dos secciones doradas seguidas.

## Tipografía
- `--disp` Big Shoulders Display 800/900, mayúsculas: titulares, nombres, precios, botones.
- `--body` Instrument Sans: lectura. Mínimo 14 px (12 a 13 solo en etiquetas cortas).
- Escalas `.xl` y `.xxl` en `vw` con tope. Titulares con `title("Línea|Línea", clase)`: cada `|` es una línea con máscara.

## Espacio y forma
- Margen lateral `--g`. Entre secciones, 90 a 190 px. Radios: 22 px tarjetas, 28 a 30 px paneles, 14 a 18 px controles.
- El producto recortado sobresale de su bloque por arriba. Es la firma de la marca, junto con el mordisco en la esquina de lo ya agregado.

## Componentes (`src/render.ts`)
- `card(p)` grilla · `card(p, "poster")` carrusel · `card(p, "wide")` fila de burgers · `card(p, "feat")` foto completa con panel de vidrio.
- `rail()` carrusel, `cards()` grilla, `line()` bebidas, `extras()` tabla de extras, `seg()` modalidad.
- `.btn` + `.gold` (principal), `.glass` (secundario), `.dark` / `.edge` (sobre dorado o crema). Uno principal por vista.
- Composiciones: Destacados bento, VIP horizontal con scroll en escritorio, Burgers filas alternadas, Tex-Mex foto a sangre, Postres con foto grande.
- Si no hay foto fiel, pieza tipográfica. Nunca una foto de otro plato.

## Vidrio
`.glass` solo en lo que flota: navegación, barra inferior, chips, hojas, avisos, panel de destacados. No en tarjetas comunes ni vidrio sobre vidrio. El texto debe leerse aunque el desenfoque no exista.

## Movimiento
- CSS para hero, hovers y hojas. GSAP (`src/motion.ts`) para scroll y vuelo al carrito.
- `--out` para entrar, `--back` para respuestas al toque. 0,25 a 0,9 s. Animá `transform` y `opacity`.
- Todo hover tiene equivalente `:active`. Nada queda oculto si el JS falla o si hay `prefers-reduced-motion`.

## Responsive
- Primero 360 px. Cortes en 700 (tablet) y 1000 (escritorio).
- Áreas táctiles de 44 px o más, `safe-area-inset`, sin scroll horizontal.
- Los dos botones de pedido se ven sin desplazar en todos los anchos: lo comprueba `npm run qa`.
