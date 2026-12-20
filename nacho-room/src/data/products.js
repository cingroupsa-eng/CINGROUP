// Wishlist. NO prices anywhere.
// To add a photo: drop the file in /public/products/ and set `image: 'products/file.jpg'`.
// `icon` picks the illustration used while there is no photo.

export const CATEGORIES = [
  { id: 'setup', name: 'Setup gamer', blurb: 'Lo que va sobre el escritorio: para jugar, crear y tener todo en orden.' },
  { id: 'muebles', name: 'Mobiliario', blurb: 'La base de la habitación: dónde me siento, dónde juego y dónde guardo todo.' },
  { id: 'luz', name: 'Iluminación', blurb: 'Luz blanca para el día y LED azul y RGB para la noche.' },
  { id: 'deco', name: 'Decoración', blurb: 'Los detalles que hacen que el cuarto se sienta mío.' },
  { id: 'pintura', name: 'Pintura y acabados', blurb: 'Azul navy, grafito y blanco: los colores que cambian todo.' },
]

// Products Nacho already chose. Store pages could not be read from the build
// environment, so names come only from what each link itself says. Unknown ones are
// labelled honestly and can be completed later (name + image).
export const CHOSEN = [
  {
    id: 'escritorio-politorno',
    name: 'Escritorio de esquina Politorno Maiorca',
    desc: 'Escritorio en L con 2 puertas, color negro / avellana. El que elegí para la zona gamer.',
    category: 'muebles',
    store: 'Tupi',
    icon: 'desk',
    url: 'https://www.tupi.com.py/producto/MKP045743/ESCRITORIO-DE-ESQUINA-POLITORNO-210085-MAIORCA-2-PUERTAS-NEGRO-NEW-AVELLANA-12342-',
  },
  {
    id: 'pc-ryzen',
    name: 'PC gamer Ryzen 5 5600GT',
    desc: '16 GB de RAM, SSD de 512 GB, fuente de 600 W y 4 fans ARGB.',
    category: 'setup',
    store: 'SS Ventas',
    icon: 'pc',
    url: 'https://www.ssventas.com.py/producto/pc-montado-ryzen-r5-5600gt-16gb-ram-ssd-512gb-fuente-600w-4x-fans-rgb-optmus-argb',
  },
  {
    id: 'nissei-1',
    name: 'Producto elegido en Nissei',
    desc: 'Ya lo elegí: tocá “Ver producto” para verlo en la tienda.',
    category: null,
    store: 'Nissei',
    icon: 'gift',
    url: 'https://nissei.com/py/catalog/product/view/id/1586437',
  },
  {
    id: 'nissei-2',
    name: 'Producto elegido en Nissei',
    desc: 'Ya lo elegí: tocá “Ver producto” para verlo en la tienda.',
    category: null,
    store: 'Nissei',
    icon: 'gift',
    url: 'https://nissei.com/py/catalog/product/view/id/1652168',
  },
  {
    id: 'ebay',
    name: 'Producto elegido en eBay',
    desc: 'Ya lo elegí: tocá “Ver producto” para verlo en la tienda.',
    category: null,
    store: 'eBay',
    icon: 'gift',
    url: 'https://www.ebay.com/itm/138014942941?var=435858502539',
  },
]

const item = (category, icon, name, desc) => ({ id: `${category}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), category, icon, name, desc })

export const WISHES = [
  // Setup gamer
  CHOSEN[1],
  item('setup', 'monitor', 'Monitor de 27 pulgadas', 'Preferiblemente de 144 Hz o más, para que todo se vea fluido.'),
  item('setup', 'arm', 'Brazo articulado para monitor', 'Libera el escritorio y deja la pantalla a la altura justa.'),
  item('setup', 'keyboard', 'Teclado mecánico RGB', 'Teclas firmes y luz que combina con la habitación.'),
  item('setup', 'mouse', 'Mouse gamer', 'Preciso, liviano y cómodo para jugar horas.'),
  item('setup', 'pad', 'Mousepad XXL negro', 'Cubre todo el frente del escritorio, teclado incluido.'),
  item('setup', 'headset', 'Auriculares gamer', 'Sonido envolvente y micrófono para jugar con amigos.'),
  item('setup', 'console', 'Soporte vertical para PS5', 'La consola parada, firme y con mejor ventilación.'),
  item('setup', 'cable', 'Organizador de cables', 'Para que no se vea ni un cable colgando.'),
  item('setup', 'controller', 'Soporte para controles PS5', 'Los joysticks ordenados y siempre cargados.'),
  item('setup', 'headset', 'Soporte para auriculares', 'Un lugar fijo para los auriculares sobre el escritorio.'),
  // Mobiliario
  CHOSEN[0],
  item('muebles', 'chair', 'Silla gamer ergonómica negra', 'Respaldo alto y buena postura para las sesiones largas.'),
  item('muebles', 'shelf', 'Estantes flotantes negros', 'Para figuras, juegos y plantas, sin ocupar el piso.'),
  item('muebles', 'cabinet', 'Mueble auxiliar para PS5', 'Guarda la consola, los juegos y los accesorios en un solo lugar.'),
  // Iluminación
  item('luz', 'ceiling', 'Lámpara LED geométrica de techo', 'Diseño moderno que se vuelve el centro de la habitación.'),
  item('luz', 'bulb', 'Luz blanca neutra de 4000 K', 'Luz clara y cómoda para estudiar y ordenar.'),
  item('luz', 'strip', 'Tiras LED RGB para el techo', 'Recorren todo el perímetro y cambian de color.'),
  item('luz', 'strip', 'Tiras LED azules detrás del escritorio', 'Iluminan la pared navy desde atrás de la pantalla.'),
  item('luz', 'shelf', 'Iluminación LED para estantes', 'Una línea de luz debajo de cada estante.'),
  item('luz', 'lamp', 'Lámpara ambiental RGB de escritorio', 'Luz de color suave para jugar de noche.'),
  // Decoración
  item('deco', 'rug', 'Alfombra gris oscura o negra', 'Abriga el piso y une la zona gamer con la de descanso.'),
  item('deco', 'frame', 'Cuadro luminoso PlayStation', 'Los cuatro símbolos iluminados en la pared.'),
  item('deco', 'sign', 'Cartel LED “GAME ON”', 'El cartel de neón arriba del setup.'),
  item('deco', 'figure', 'Figuras decorativas de videojuegos', 'Mis personajes favoritos en los estantes.'),
  item('deco', 'plant', 'Plantas pequeñas', 'Un poco de verde para equilibrar tanta luz azul.'),
  item('deco', 'pillow', 'Almohadones negros y azules', 'Para la cama y para estar cómodo leyendo o jugando.'),
  item('deco', 'bed', 'Ropa de cama negra y azul', 'Sábanas y acolchado en los colores de la habitación.'),
  // Pintura y acabados
  item('pintura', 'paint-navy', 'Pintura azul navy mate', 'Para la pared principal, detrás del escritorio.'),
  item('pintura', 'paint-graphite', 'Pintura gris grafito mate', 'Para las paredes secundarias.'),
  item('pintura', 'paint-white', 'Pintura blanca para techo', 'Un techo blanco que refleja bien la luz.'),
  item('pintura', 'paint', 'Pintura lavable de buena calidad', 'Que dure y se pueda limpiar fácil.'),
  item('pintura', 'slats', 'Paneles negros de listones verticales', 'El detalle que le da textura a la pared del setup.'),
]
