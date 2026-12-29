# Sistema visual

**Idea:** *Mordé sin miedo.* La mordida es la firma: la pizza del hero se muerde al tocarla y cada producto agregado queda con su bloque mordido.

**Color** (campos planos de borde a borde): azul `#173BFF`, amarillo `#FFD400`, rojo `#E01030` (oscurecido desde `#EC1538` para que el blanco pase AA), negro `#090909`, blanco cálido `#F8F5EF`. Rojo sobre amarillo o negro: solo titulares.

**Tipografía:** Big Shoulders Display 900 (muy cercana a la de la carta) para titulares, precios y botones; Instrument Sans para leer; Caveat Brush solo para la nota a mano del hero.

**Escala:** `.xxl` 35vw, `.xl` 23vw, `.l` 17.5vw en móvil. Interlineado mínimo .84; con acentos o `¿`, más.

**Formas:** esquinas desparejas (4/24/6/20 px), etiquetas inclinadas entre 1 y 5 grados, queso que chorrea del header, papel picado en Tex-Mex, papel rasgado en pizzas.

**Tarjetas:** `poster` (carrusel), `tile` (grilla), `wide` (burgers), `trio`, `line` (bebidas). El color del bloque lo define la sección con `--c` / `--ct`.

**Imagen:** recorte que sobresale > foto a sangre > pieza tipográfica (cuando no hay foto fiel). Pizzas: ilustradas con sus ingredientes.

**Movimiento:** solo `transform`/`opacity`. Scroll con `animation-timeline: view()` como mejora progresiva. `prefers-reduced-motion` apaga todo.

**Tacto:** mínimo 44 px, barra inferior con safe area.
