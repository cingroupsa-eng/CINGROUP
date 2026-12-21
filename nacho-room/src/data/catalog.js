// Product catalogue, linked to the 3D room.
//
// Rules (from the brief):
// - Never invent brands, models, prices or links. `brand`, `store`, `url` and `price`
//   are only set when they are verified. The store pages could not be opened from
//   the build environment, so NO price is verified → none is shown.
// - status: 'owned' (Nacho already has it) · 'chosen' (already picked, has a link) · 'recommended'
// - `view` is the camera shot used by "Ver en la habitación" and by the product render.
// - `image`: renders/<id>.webp (render of the item in the 3D room, made by
//   scripts/capture-gallery.cjs). A real product photo can replace it later.

export const CATEGORIES = [
  { id: 'setup', name: 'Setup gamer' },
  { id: 'muebles', name: 'Mobiliario' },
  { id: 'luz', name: 'Iluminación' },
  { id: 'deco', name: 'Decoración' },
  { id: 'pintura', name: 'Pintura y acabados' },
]

const v = (pos, target) => ({ pos, target })

export const PRODUCTS = [
  /* ---------- A. Ya lo tengo ---------- */
  {
    id: 'teclado', status: 'owned', category: 'setup', icon: 'keyboard',
    name: 'Mi teclado', desc: 'Ya lo tengo. Va al centro del escritorio, sobre el desk mat, alineado con el monitor.',
    features: ['Ubicación: frente al monitor', 'Sobre el desk mat', 'Cable por la bandeja oculta'],
    view: v([-0.52, 1.08, -1.02], [-0.7, 0.77, -1.48]),
  },
  {
    id: 'mouse', status: 'owned', category: 'setup', icon: 'mouse',
    name: 'Mi mouse', desc: 'Ya lo tengo. A la derecha del teclado, con todo el ancho del desk mat para moverlo.',
    features: ['Ubicación: a la derecha del teclado', 'Sobre el desk mat'],
    view: v([-0.18, 1.0, -1.12], [-0.34, 0.77, -1.47]),
  },
  {
    id: 'soporte-auriculares', status: 'owned', category: 'setup', icon: 'headset',
    name: 'Mi soporte para auriculares', desc: 'Ya lo tengo. Va a la izquierda del monitor para tener los auriculares siempre a mano.',
    features: ['Ubicación: izquierda del monitor', 'Libera espacio en el escritorio'],
    view: v([-0.82, 1.16, -1.02], [-1.15, 0.95, -1.7]),
  },
  {
    id: 'soporte-ps', status: 'owned', category: 'setup', icon: 'console',
    name: 'Mi soporte para PlayStation', desc: 'Ya lo tengo. La consola queda parada sobre el mueble del escritorio, en la esquina.',
    features: ['Ubicación: esquina del escritorio en L', 'Consola en vertical, bien ventilada'],
    view: v([-0.75, 1.25, -0.98], [-1.49, 1.0, -1.38]),
  },

  /* ---------- B. Elegidos (con enlace) ---------- */
  {
    id: 'escritorio-politorno', status: 'chosen', category: 'muebles', icon: 'desk',
    name: 'Escritorio de esquina Maiorca', brand: 'Politorno', store: 'Tupi',
    desc: 'Escritorio en L, negro con avellana, con mueble de 2 puertas. Es la base de toda la zona gamer.',
    features: ['Formato de esquina (en L)', 'Color negro / avellana', 'Mueble con 2 puertas'],
    url: 'https://www.tupi.com.py/producto/MKP045743/ESCRITORIO-DE-ESQUINA-POLITORNO-210085-MAIORCA-2-PUERTAS-NEGRO-NEW-AVELLANA-12342-',
    view: v([0.0, 1.6, 0.4], [-0.8, 0.75, -1.5]),
  },
  {
    id: 'pc-ryzen', status: 'chosen', category: 'setup', icon: 'pc', store: 'SS Ventas',
    name: 'PC gamer Ryzen 5 5600GT',
    desc: 'PC armada con vidrio templado y ventiladores ARGB, a la derecha del escritorio.',
    features: ['Procesador Ryzen 5 5600GT', '16 GB de RAM', 'SSD de 512 GB', 'Fuente de 600 W', '4 ventiladores ARGB'],
    url: 'https://www.ssventas.com.py/producto/pc-montado-ryzen-r5-5600gt-16gb-ram-ssd-512gb-fuente-600w-4x-fans-rgb-optmus-argb',
    view: v([-0.25, 1.2, -0.85], [0.2, 1.0, -1.63]),
  },
  {
    id: 'nissei-1', status: 'chosen', category: null, icon: 'gift', store: 'Nissei',
    name: 'Producto elegido en Nissei', desc: 'Ya lo elegí. Tocá “Ver producto” para verlo en la tienda.',
    features: [], url: 'https://nissei.com/py/catalog/product/view/id/1586437',
  },
  {
    id: 'nissei-2', status: 'chosen', category: null, icon: 'gift', store: 'Nissei',
    name: 'Producto elegido en Nissei', desc: 'Ya lo elegí. Tocá “Ver producto” para verlo en la tienda.',
    features: [], url: 'https://nissei.com/py/catalog/product/view/id/1652168',
  },
  {
    id: 'ebay', status: 'chosen', category: null, icon: 'gift', store: 'eBay',
    name: 'Producto elegido en eBay', desc: 'Ya lo elegí. Tocá “Ver producto” para verlo en la tienda.',
    features: [], url: 'https://www.ebay.com/itm/138014942941?var=435858502539',
  },

  /* ---------- B. Recomendados ---------- */
  // Setup
  {
    id: 'monitor', status: 'recommended', category: 'setup', icon: 'monitor',
    name: 'Monitor gamer de 27 pulgadas', desc: 'La pieza central del setup, en un brazo articulado para dejar el escritorio libre.',
    features: ['27 pulgadas', '144 Hz o más', 'Panel IPS para buenos colores', 'Bordes finos'],
    view: v([-0.45, 1.2, -0.95], [-0.66, 1.06, -1.64]),
  },
  {
    id: 'brazo', status: 'recommended', category: 'setup', icon: 'arm',
    name: 'Brazo articulado para monitor', desc: 'Pantalla a la altura justa y sin base ocupando el escritorio.',
    features: ['Con resorte de gas', 'Abrazadera al borde del escritorio', 'Cable guiado por dentro del brazo'],
    view: v([-0.2, 1.25, -1.05], [-0.66, 1.0, -1.75]),
  },
  {
    id: 'desk-mat', status: 'recommended', category: 'setup', icon: 'pad',
    name: 'Desk mat XXL', desc: 'Una base continua para teclado y mouse que ordena todo el frente del escritorio.',
    features: ['Unos 90 × 40 cm', 'Gris oscuro o negro', 'Bordes cosidos'],
    view: v([-0.3, 1.35, -0.85], [-0.6, 0.76, -1.5]),
  },
  {
    id: 'cables', status: 'recommended', category: 'setup', icon: 'cable',
    name: 'Organizador de cables', desc: 'Bandeja bajo la tapa y canal detrás del escritorio: ningún cable a la vista.',
    features: ['Bandeja bajo el escritorio', 'Cubrecables para la pared', 'Precintos de velcro'],
  },
  {
    id: 'soporte-controles', status: 'recommended', category: 'setup', icon: 'controller',
    name: 'Base de carga para controles', desc: 'Los dos controles parados y cargando, al lado de la consola.',
    features: ['Para dos controles', 'Al lado de la consola'],
    view: v([-0.85, 1.1, -0.7], [-1.49, 0.85, -1.08]),
  },
  // Mobiliario
  {
    id: 'silla', status: 'recommended', category: 'muebles', icon: 'chair',
    name: 'Silla gamer ergonómica negra', desc: 'Respaldo alto con apoyo lumbar, para sesiones largas con buena postura.',
    features: ['Respaldo alto con apoyacabeza', 'Apoyo lumbar', 'Apoyabrazos regulables', 'Base metálica con ruedas'],
    view: v([1.0, 1.35, 0.6], [0.4, 0.7, -0.55]),
  },
  {
    id: 'cabecera', status: 'recommended', category: 'muebles', icon: 'bed',
    name: 'Cabecera tapizada a la pared', desc: 'Paneles verticales acolchados en terciopelo azul navy sobre un panel de madera, con luz detrás.',
    features: ['Canales verticales acolchados', 'Terciopelo azul navy', 'Panel de madera que sostiene la mesita', 'LED cálido o azul detrás'],
    view: v([0.1, 1.3, 0.2], [-1.0, 1.0, 1.75]),
  },
  {
    id: 'mesita', status: 'recommended', category: 'muebles', icon: 'cabinet',
    name: 'Mesita de noche flotante', desc: 'Un cajón de madera suspendido junto a la cama, con luz cálida por debajo.',
    features: ['Flotante, sin patas', 'Madera nogal y frente negro', 'Con un cajón'],
    view: v([0.45, 1.1, 0.85], [-0.1, 0.7, 1.65]),
  },
  {
    id: 'estantes', status: 'recommended', category: 'muebles', icon: 'shelf',
    name: 'Estantes flotantes', desc: 'Dos estantes sobre la esquina del escritorio para libros, juegos y decoración.',
    features: ['Madera oscura', 'Fijación oculta', 'Con luz LED debajo'],
    view: v([-0.6, 1.6, -0.6], [-1.62, 1.6, -1.42]),
  },
  // Iluminación
  {
    id: 'lampara-techo', status: 'recommended', category: 'luz', icon: 'ceiling',
    name: 'Lámpara LED geométrica de techo', desc: 'Un hexágono de luz blanca neutra en el centro de la habitación.',
    features: ['Luz blanca neutra de 4000 K', 'Marco metálico oscuro', 'Forma hexagonal'],
    view: v([-0.8, 1.3, 1.0], [0.1, 2.4, 0.15]),
  },
  {
    id: 'tiras-led', status: 'recommended', category: 'luz', icon: 'strip',
    name: 'LED indirecto en el techo', desc: 'Tiras ocultas en un borde de yeso: la luz baña el techo sin que se vea la tira.',
    features: ['Escondidas detrás de un borde', 'Azul o cálido, a elección', 'Regulables'],
    view: v([0.3, 1.4, 0.6], [-0.4, 2.55, -1.2]),
  },
  {
    id: 'led-escritorio', status: 'recommended', category: 'luz', icon: 'strip',
    name: 'LED azul detrás del escritorio', desc: 'Una línea de luz que ilumina la pared navy desde atrás de la pantalla.',
    features: ['Detrás de la tapa del escritorio', 'Luz azul suave'],
    view: v([0.0, 1.0, -0.7], [-0.7, 0.85, -1.9]),
  },
  {
    id: 'barra-monitor', status: 'recommended', category: 'luz', icon: 'lamp',
    name: 'Barra de luz para monitor', desc: 'Ilumina el teclado sin reflejos en la pantalla.',
    features: ['Se apoya arriba del monitor', 'Luz cálida regulable'],
    view: v([-0.5, 1.35, -0.95], [-0.66, 1.25, -1.64]),
  },
  {
    id: 'luz-estantes', status: 'recommended', category: 'luz', icon: 'shelf',
    name: 'Luz LED para estantes', desc: 'Una línea de luz cálida debajo de cada estante.',
    features: ['Tira LED cálida', 'Escondida bajo el estante'],
    view: v([-0.35, 1.75, -0.45], [-1.62, 1.4, -1.42]),
  },
  // Decoración
  {
    id: 'ropa-cama', status: 'recommended', category: 'deco', icon: 'bed',
    name: 'Ropa de cama azul y negra', desc: 'Acolchado azul navy, sábanas blancas, manta gris y almohadones en capas.',
    features: ['Acolchado azul navy', 'Sábanas blanco cálido', 'Manta tejida gris oscuro', 'Almohadones de terciopelo'],
    view: v([0.3, 1.5, -0.5], [-1.06, 0.5, 0.8]),
  },
  {
    id: 'alfombra', status: 'recommended', category: 'deco', icon: 'rug',
    name: 'Alfombra gris oscura', desc: 'Une la zona gamer con la de descanso y abriga el piso.',
    features: ['Gris oscuro', 'Unos 160 × 210 cm', 'Pelo corto'],
    view: v([1.2, 2.0, 1.4], [0.15, 0, 0.25]),
  },
  {
    id: 'cortinas', status: 'recommended', category: 'deco', icon: 'curtain',
    name: 'Cortinas en dos capas', desc: 'Una voile blanca para el día y cortinas gris grafito para la noche, desde el techo.',
    features: ['Voile blanco cálido', 'Cortina gris grafito', 'Riel al techo'],
    view: v([-0.5, 1.5, 0.3], [1.7, 1.4, 0.85]),
  },
  {
    id: 'cuadro-luminoso', status: 'recommended', category: 'deco', icon: 'frame',
    name: 'Cuadro luminoso de símbolos gamer', desc: 'Los cuatro símbolos de control iluminados en la pared azul.',
    features: ['Marco negro', 'Luz blanca suave'],
    view: v([0.15, 1.6, -0.15], [0.8, 1.55, -1.87]),
  },
  {
    id: 'cartel-neon', status: 'recommended', category: 'deco', icon: 'sign',
    name: 'Cartel LED “GAME ON”', desc: 'El cartel de neón sobre los listones del setup.',
    features: ['Neón LED', 'Azul'],
    view: v([-0.3, 1.7, -0.2], [-0.68, 2.08, -1.85]),
  },
  {
    id: 'figuras', status: 'recommended', category: 'deco', icon: 'figure',
    name: 'Figuras y objetos decorativos', desc: 'Figuras de videojuegos, libros y una escultura metálica en los estantes.',
    features: ['Pocas piezas, bien elegidas', 'Colores de la habitación'],
    view: v([-0.9, 1.5, -0.95], [-1.62, 1.45, -1.42]),
  },
  {
    id: 'plantas', status: 'recommended', category: 'deco', icon: 'plant',
    name: 'Plantas', desc: 'Una planta alta junto a la ventana y otras chicas en el escritorio y los estantes.',
    features: ['Una grande en maceta', 'Dos o tres pequeñas'],
    view: v([0.4, 1.3, 0.4], [1.39, 0.8, 1.6]),
  },
  // Pintura y acabados
  {
    id: 'pintura-navy', status: 'recommended', category: 'pintura', icon: 'paint-navy',
    name: 'Pintura azul navy mate', desc: 'Para la pared principal, detrás del escritorio.',
    features: ['Acabado mate', 'Lavable'],
    view: v([0.6, 1.5, 1.0], [0, 1.4, -1.9]),
  },
  {
    id: 'pintura-grafito', status: 'recommended', category: 'pintura', icon: 'paint-graphite',
    name: 'Pintura gris grafito mate', desc: 'Para las paredes secundarias.',
    features: ['Acabado mate', 'Lavable'],
    view: v([0.6, 1.5, 0], [-1.75, 1.4, 0.5]),
  },
  {
    id: 'pintura-blanca', status: 'recommended', category: 'pintura', icon: 'paint-white',
    name: 'Pintura blanca para techo', desc: 'Un blanco cálido que refleja bien la luz indirecta.',
    features: ['Blanco cálido', 'Mate'],
    view: v([0, 1.2, 0.6], [0, 2.6, -0.2]),
  },
  {
    id: 'paneles', status: 'recommended', category: 'pintura', icon: 'slats',
    name: 'Paneles negros de listones verticales', desc: 'Textura y profundidad en la pared del setup, con luz rasante desde arriba.',
    features: ['Listones negros', 'Del zócalo al techo', 'Luz rasante arriba'],
    view: v([0.4, 1.5, 0.3], [-0.6, 1.5, -1.85]),
  },
  {
    id: 'placard', status: 'existing', category: null, icon: 'cabinet',
    name: 'Placard existente', desc: 'No se mueve: queda exactamente donde está. Solo se integra con puertas grafito, tiradores de metal y una línea de luz.',
    features: ['Ubicación original, fija', 'Puertas grafito', 'Tiradores de metal cepillado'],
    view: v([-0.85, 1.55, 0.85], [1.45, 1.1, -0.95]),
  },
]

export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]))
export const RENDER = (id) => `${import.meta.env.BASE_URL}renders/${id}.webp`
// Products that have a render (everything with a camera view).
export const hasRender = (p) => !!p.view
