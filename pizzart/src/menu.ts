/**
 * Carta PIZZART — fuente única de productos y precios.
 * Transcripta de "Menu PIZZART-24.01.2025" (6 páginas). Precios en miles de guaraníes.
 * PRECIOS HISTÓRICOS: pendientes de confirmación por PIZZART.
 */
export const PRICE_NOTE = "Precios de la carta de enero 2025, a confirmar por PIZZART.";

export interface Choice { id: string; label: string; price: number }
export interface Group {
  id: string;
  label: string;
  /** one = elegir una opción; many = extras opcionales */
  type: "one" | "many";
  /** size: el precio de la opción reemplaza al precio base; add: se suma */
  mode: "size" | "add";
  choices: Choice[];
  required?: boolean;
}
export interface Product {
  id: string;
  section: SectionId;
  sub?: string;
  name: string;
  desc?: string;
  price: number;
  /** nombre de archivo en public/img (sin extensión) */
  img?: string;
  /** cut = recorte transparente, photo = foto a sangre */
  imgKind?: "cut" | "photo";
  /** true cuando la foto sale de la carta original de PIZZART */
  real?: boolean;
  /** ingredientes para la pizza ilustrada */
  tops?: string[];
  isNew?: boolean;
  hot?: boolean;
  groups?: Group[];
}
export type SectionId =
  | "pizzas" | "burgers" | "sandwiches" | "texmex" | "entradas"
  | "salads" | "specials" | "postres" | "bebidas";

const c = (label: string, price = 0): Choice => ({
  id: label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
  label, price,
});
const list = (s: string, price: number) => s.split(", ").map((l) => c(l, price));

export const PIZZA_EXTRAS: Group[] = [
  { id: "quesos", label: "Quesos extra", type: "many", mode: "add", choices: list("Catupiry, Mozzarella, Tradicional, Roquefort", 15) },
  { id: "vegetales", label: "Vegetales extra", type: "many", mode: "add", choices: list("Cebolla, Locote, Palmito, Rúcula, Aceitunas, Choclo, Ají picante, Morrones, Ajo tostado", 8) },
  { id: "proteinas", label: "Proteínas extra", type: "many", mode: "add", choices: list("Pepperoni, Calabresa, Bacon, Pollo, Jamón crudo, Jamón, Atún, Anchoas", 12) },
  { id: "borde", label: "Borde", type: "many", mode: "add", choices: [c("Borde relleno", 17)] },
];
export const BURGER_EXTRAS: Group = {
  id: "extras", label: "Extras", type: "many", mode: "add",
  choices: [c("Extra burger", 12), ...list("Lechuga americana, Rúcula, Tomate, Huevo, Tiras de bacon, Jamón, Cebolla, Cebolla morada, Pepinillos, Mozzarella, Cheddar, Roquefort, Aros de cebolla", 7)],
};
export const SAUCES: Group = {
  id: "salsas", label: "Salsas extra", type: "many", mode: "add",
  choices: [c("Guacamole", 10), ...list("De la casa, BBQ, Cheddar, Honey mustard, De ajo, Buffalo, Criolla, Tártara", 7)],
};
const sizes = (m: number, g: number): Group => ({
  id: "tamano", label: "Tamaño", type: "one", mode: "size", required: true, choices: [c("Mediana", m), c("Grande", g)],
});
const FORMAT: Group = { id: "formato", label: "Formato", type: "one", mode: "add", required: true, choices: [c("Pizza"), c("Calzón")] };
const SMASH: Group = { id: "carne", label: "Versión", type: "one", mode: "add", required: true, choices: [c("Clásica"), c("Smash")] };
const pick = (id: string, label: string, opts: string): Group => ({ id, label, type: "one", mode: "add", required: true, choices: list(opts, 0) });
const SIDES = "Papas rústicas, Ensalada mixta, Vegetales salteados, Mac & cheese, Mashed potatoes";
const SIDE: Group[] = [
  pick("side", "Side incluido", SIDES),
  { id: "extra-side", label: "Extra side", type: "many", mode: "add", choices: list(SIDES, 25) },
];

const slug = (s: string) => c(s).id;
type Extra = Partial<Product>;

/** Pizza: ingredientes ilustrados = ingredientes declarados en la carta. */
const pz = (sub: string, name: string, m: number, g: number, desc: string, tops: string, x: Extra = {}): Product => ({
  id: "pizza-" + slug(name), section: "pizzas", sub, name, price: m, desc: "Salsa pomodoro, queso mozzarella" + desc,
  tops: tops.split(" ").filter(Boolean),
  groups: [sizes(m, g), ...(sub === "clasicas" ? [FORMAT] : []), ...PIZZA_EXTRAS], ...x,
});
const it = (section: SectionId, sub: string, name: string, price: number, desc = "", x: Extra = {}): Product => ({
  id: section + "-" + slug(name), section, sub, name, price, desc, imgKind: x.img ? "cut" : undefined, ...x,
});
const ph = (img: string, x: Extra = {}): Extra => ({ img, imgKind: "photo", ...x });
const bg = (name: string, single: number, dbl: number | null, desc: string, x: Extra = {}): Product =>
  it("burgers", "burgers", name, single, desc, {
    groups: [
      ...(dbl ? [{ id: "tamano", label: "Tamaño", type: "one", mode: "size", required: true, choices: [c("Single", single), c("Double", dbl)] } as Group] : []),
      SMASH, BURGER_EXTRAS, SAUCES,
    ], ...x,
  });
const sw = (sub: string, name: string, price: number, desc: string, x: Extra = {}) => it("sandwiches", sub, name, price, desc, { groups: [SAUCES], ...x });

export const PRODUCTS: Product[] = [
  // ───────── VIP — VERY IMPORTANT PIZZAS
  pz("vip", "PIZZART", 75, 85, ", queso parmesano, jamón crudo y tomate cherry.", "crudo parmesano cherry"),
  pz("vip", "Del Maestro Germán", 65, 75, ", jamón, morrones y cebolla.", "jamon morron cebolla"),
  pz("vip", "De la Casa", 75, 85, ", parmesano, rúcula y jamón crudo.", "crudo rucula parmesano"),
  pz("vip", "Indian", 70, 80, ", pollo, cebolla morada, morrones, tomate cherry y ají.", "pollo morada morron cherry aji", { hot: true }),
  pz("vip", "Blue Bacon", 75, 85, ", queso azul, bacon y cebolla morada.", "bacon azul morada"),
  pz("vip", "California", 100, 110, ", camarones salteados al ajillo y verdeo.", "camaron camaron verdeo"),
  pz("vip", "Di Bufala", 80, 90, ", mozzarella di bufala, tomates cherry y albahaca.", "bufala cherry albahaca"),
  pz("vip", "Diavola", 70, 80, ", pepperoni, ají y albahaca.", "pepperoni aji albahaca", { hot: true }),
  pz("vip", "La de Yiyi", 70, 80, ", queso azul, tomate y albahaca.", "tomate azul albahaca"),
  pz("vip", "La de Nic", 70, 80, ", queso catupiry, tomate y aceitunas negras.", "tomate catupiry aceituna"),
  pz("vip", "Los Angeles", 70, 80, ", pepperoni, champignones, morrones y cebolla morada.", "pepperoni champi morron morada"),
  pz("vip", "Pesto y Cherry", 70, 80, ", tomates cherry, salsa pesto.", "cherry pesto"),
  pz("vip", "Capricciosa", 90, 100, ", queso burrata, tomates cherry, salsa pesto. (Consultar disponibilidad)", "burrata cherry pesto", { isNew: true }),
  pz("vip", "Italian", 100, 100, "", "cherry pesto rallado", {
    desc: "Masa estilo italiana, salsa pomodoro, queso mozzarella, tomates cherry, pesto y borde de parmesano rallado.",
    groups: PIZZA_EXTRAS,
  }),
  // ───────── PIZZAS & CALZONES
  pz("clasicas", "Mozzarella", 50, 60, " y albahaca.", "albahaca"),
  pz("clasicas", "Margherita", 60, 70, ", tomate y albahaca.", "tomate albahaca"),
  pz("clasicas", "Napolitana", 60, 70, ", tomate, albahaca y ajo.", "tomate ajo albahaca"),
  pz("clasicas", "Pepperoni", 65, 75, " y pepperoni.", "pepperoni pepperoni"),
  pz("clasicas", "Mexicana", 60, 70, ", tomate, cebolla morada y ají.", "tomate morada aji", { hot: true }),
  pz("clasicas", "Palmito", 60, 70, ", palmito y salsa golf.", "palmito golf"),
  pz("clasicas", "Rúcula", 65, 75, ", rúcula fresca, tomate seco o cherry.", "cherry rucula rucula"),
  pz("clasicas", "Choclo", 55, 65, ", choclo.", "choclo choclo"),
  pz("clasicas", "Portuguesa", 65, 75, ", jamón, huevo duro y cebolla morada.", "jamon huevo morada"),
  pz("clasicas", "Calabresa", 65, 75, ", calabresa y cebolla morada.", "calabresa morada"),
  pz("clasicas", "Cuatro Quesos", 65, 75, ", queso azul, queso parmesano y queso catupiry.", "catupiry azul parmesano"),
  pz("clasicas", "Brasilera", 60, 70, ", bacon y choclo.", "bacon choclo"),
  pz("clasicas", "Jamón & Queso", 55, 65, " y jamón.", "jamon jamon"),
  pz("clasicas", "Pollo & Catupiry", 65, 75, ", catupiry y pollo.", "pollo catupiry"),
  pz("clasicas", "Atún", 65, 75, ", atún y alcaparras.", "atun alcaparra"),
  pz("clasicas", "Cebolla", 55, 65, " y cebolla.", "cebolla cebolla"),
  pz("clasicas", "Bacon", 60, 70, " y bacon.", "bacon bacon"),
  pz("clasicas", "Morrones", 55, 65, ", morrones y cebolla.", "morron cebolla"),
  pz("clasicas", "Anchoas", 70, 80, ", anchoas, aceitunas negras y orégano.", "anchoa aceituna oregano"),
  pz("clasicas", "Vegetariana", 70, 80, ", champignones, morrones, tomate y aceitunas negras.", "tomate champi morron aceituna"),
  pz("clasicas", "Ajo Tostado", 55, 65, " y ajo tostado.", "ajo ajo"),

  // ───────── BURGERS
  bg("Classic Burger", 34, 46, "Carne casera con cheddar, lechuga americana, tomate, huevo y nuestra salsa.", { img: "classic" }),
  bg("Cheese Burger", 28, 40, "Carne casera con cheddar y nuestra salsa.", { img: "cheese" }),
  bg("Barbecue Burger", 28, 40, "Carne casera con cheddar y nuestra salsa barbecue.", { img: "bbq" }),
  bg("Bacon Burger", 34, 46, "Carne casera con cheddar, tiras de bacon y nuestra salsa.", { img: "bacon" }),
  bg("Fried Onion Burger", 34, null, "Smash burger, cebolla frita, queso cheddar y nuestra salsa.", { img: "onion" }),
  bg("Brie Burger", 36, null, "Carne casera con queso brie, rúcula, tomate, cebolla morada y nuestra salsa.", { img: "brie" }),
  bg("American Burger", 36, null, "Carne casera con queso cheddar, lechuga americana, tomate, tiras de bacon, cebolla morada, pepinillos y nuestra salsa barbecue.", { img: "american" }),
  bg("Mozza Burger", 28, null, "Carne casera, queso mozzarella, nuestra salsa.", ph("mozza")),
  bg("Animal Burger", 48, null, "Doble de carne casera con cheddar, tiras de bacon, aros de cebolla y nuestra salsa.", { img: "tower" }),
  bg("Blue Bacon Burger", 34, null, "Carne casera con queso azul, tiras de bacon, cebolla morada y nuestra salsa.", { img: "blue" }),

  // ───────── SANDWICHES
  sw("chicken", "Club Sandwich", 35, "Pan integral, salsa tártara, pollo grillé, bacon, huevo duro, lechuga y tomate.", { img: "club" }),
  sw("chicken", "Crispy Chicken Sandwich", 35, "Pan brioche, crispy chicken, coleslaw, pepinillo y salsa honey mustard.", { img: "r-crispy", real: true, isNew: true }),
  sw("chicken", "Spicy Crispy Chicken Sandwich", 35, "Pan brioche, spicy crispy chicken, coleslaw, pepinillo y salsa honey mustard.", { img: "spicy", isNew: true, hot: true }),
  sw("beef", "Criollo Pulled Beef", 45, "Pan brioche, vacío desmenuzado ahumado, queso mozzarella, lechuga, tomate, salsa criolla.", { img: "pulled" }),
  sw("beef", "American Pulled Beef", 45, "Pan brioche, vacío desmenuzado ahumado, cebolla crispy, bacon, queso cheddar, salsa barbecue."),
  sw("beef", "Sandwich de Lomito", 36, "Lomito con queso mozzarella, jamón, huevo frito, lechuga, tomate y mayonesa."),
  sw("beef", "Sandwich de Picanha", 45, "Pan baguette, picanha acebollada, queso mozzarella, mayonesa y salsa de ajo."),

  // ───────── TEX-MEX
  it("texmex", "tacos", "Tacos de Carne", 50, "4 tacos de carne de res con tortilla de maíz, salteado de vegetales, pico de gallo y cilantro. Acompaña: guacamole, salsa picante y sour cream.", ph("tcarne")),
  it("texmex", "tacos", "Tacos de Pollo", 45, "4 tacos de carne de pollo con tortilla de maíz, salteado de vegetales, pico de gallo y cilantro. Acompaña: guacamole, salsa picante y sour cream.", ph("tpollo")),
  it("texmex", "tacos", "Tacos de Carne Asada", 50, "4 tacos de carne de res con tortilla de maíz, cebolla y cilantro. Acompaña: guacamole, salsa picante y sour cream.", ph("tasada")),
  it("texmex", "tacos", "Tacos de Barbacoa", 50, "4 tacos de carne de res desmenuzada con tortilla de harina de maíz, pico de gallo y cilantro. Acompaña: guacamole, salsa picante y sour cream.", ph("tbarbacoa")),
  it("texmex", "tacos", "Tacos al Pastor", 50, "4 tacos de cerdo, salsa y trozos de piña, con tortilla de harina de maíz, salteado de vegetales, pico de gallo y cilantro. Acompaña: guacamole, salsa picante y sour cream.", ph("r-tacos", { real: true })),
  it("texmex", "mas", "Quesadillas", 35, "¡De queso! Con opción de sumar carne o pollo.", ph("quesadilla", { isNew: true, groups: [{ id: "extra", label: "Extra", type: "many", mode: "add", choices: list("Carne, Pollo", 10) }] })),
  it("texmex", "share", "Burritos", 60, "2 burritos de carne o pollo, con tortilla de harina de trigo, cebolla y morrones salteados y cilantro. Acompaña: guacamole y salsa picante.", ph("burrito", { isNew: true, groups: [pick("relleno", "Relleno", "Carne, Pollo")] })),
  it("texmex", "share", "Fajitas Mexicanas", 110, "Fajitas de carne y pollo, acompañadas con tortilla mexicana, guacamole, pico de gallo y salsa picante."),
  it("texmex", "share", "Loaded Beef Nachos", 80, "Nachos bañados con salsa cheddar y carne molida.", { img: "nachos", isNew: true }),

  // ───────── ENTRADAS
  it("entradas", "sides", "Focaccia", 35, "Pan italiano y romero."),
  it("entradas", "sides", "Papas Fritas", 20, "", { img: "fries" }),
  it("entradas", "sides", "Papas Rústicas", 22, "", ph("rustic")),
  it("entradas", "sides", "Papas Cheddar & Bacon", 38),
  it("entradas", "sides", "Papas Rústicas Cheddar & Bacon", 40),
  it("entradas", "sides", "Papas Animal", 45),
  it("entradas", "sides", "Onion Rings", 30, "", ph("rings")),
  it("entradas", "starters", "Chicken Wings", 45, "", { img: "wings" }),
  it("entradas", "starters", "Milanesitas", 50, "Carne, pollo o queso.", ph("strips", { isNew: true, groups: [pick("sabor", "Sabor", "Carne, Pollo, Queso")] })),
  it("entradas", "starters", "Empanadas Artesanales", 50, "Carne, jamón y queso u osobuco.", { groups: [pick("sabor", "Sabor", "Carne, Jamón y queso, Osobuco")] }),
  it("entradas", "starters", "Tapa Cuadril", 100, "", ph("cuadril")),
  it("entradas", "starters", "Camarones al Ajillo", 100, "", { img: "ajillo" }),
  it("entradas", "starters", "Camarones a la Milanesa", 100),
  it("entradas", "starters", "Romanitas de Tilapia & Papas", 75),
  it("entradas", "share", "For Sure", 160, "Alitas de pollo, tapa cuadril, papas fritas, aros de cebolla, acompañadas de salsa barbecue y buffalo."),
  it("entradas", "share", "Jardinera x\u00a03", 145, "Jamón, jamón crudo, calabresa, pepperoni, queso mozzarella, queso brie, queso roquefort, queso marinado, huevos de codorniz, aceitunas, pepinillo y focaccia.", ph("board")),
  it("entradas", "share", "Fritadas", 180, "Milanesitas de carne, pollo, queso, romanitas de tilapia, papas fritas y aceitunas.", ph("r-fritadas", { real: true })),

  // ───────── FRESH SALADS & WRAPS
  it("salads", "wraps", "Chicken Caesar Wrap", 60, "Nuestra deliciosa caesar salad con tiritas de pollo grillé envuelta en tortilla de harina de trigo.", { img: "wrap", isNew: true }),
  it("salads", "wraps", "Buffalo Caesar Wrap", 60, "Nuestra deliciosa caesar salad con tiritas picantes de crispy chicken envuelta en tortilla de harina de trigo.", ph("buffalo", { isNew: true, hot: true })),
  it("salads", "salads", "Caesar Salad", 45, "Lechuga americana, lechuga, pollo grillé, croutones y salsa caesar.", ph("caesar")),
  it("salads", "salads", "De la Casa", 50, "Lechuga americana, lechuga, rúcula, tomate, cebolla, queso brie, pollo y salsa tártara.", { img: "casa" }),
  it("salads", "salads", "Cobb Salad", 60, "Lechuga americana, tomate cherry, bacon, pollo grillé, huevo duro, aguacate, queso azul, cebolla morada y salsa vinaigrette.", { img: "r-cobb", real: true }),
  it("salads", "salads", "Gigi Salad", 100, "Lechuga americana, tomate cherry, bacon, camarones, huevo duro, aguacate, cebolla morada y salsa vinaigrette."),

  // ───────── PIZZART SPECIALS + KIDS
  it("specials", "grilled", "Lomito", 80, "Grilled. Acompaña un side.", ph("r-lomito", { real: true, groups: SIDE })),
  it("specials", "grilled", "Pollo", 60, "Grilled. Acompaña un side.", { img: "pollo", groups: SIDE }),
  it("specials", "grilled", "Tilapia", 70, "Grilled. Acompaña un side.", { img: "tilapia", groups: SIDE }),
  it("specials", "chef", "Spaghetti con Camarones", 95, "Spaghetti al ajillo con camarones y verdeo.", { img: "shrimpasta" }),
  it("specials", "chef", "Fettuccine Alfredo", 60, "Fettuccine con salsa Alfredo, tiras de pollo y verdeo.", { img: "r-pasta", real: true }),
  it("specials", "kids", "Burger y Papas", 35, "Pan, carne y queso.", { img: "kidburger" }),
  it("specials", "kids", "Nuggets y Mac & Cheese", 40, "", { img: "mac" }),
  it("specials", "kids", "Nuggets y Papas", 35, "", { img: "nuggets" }),

  // ───────── DESSERTS
  it("postres", "pizza", "Pizza Havanna", 65, "Nuestra masa casera, con dulce de leche Havanna, banana y canela.", { tops: ["ddl", "banana", "canela"], groups: [sizes(65, 75)] }),
  it("postres", "pizza", "Pizza de Nutella", 65, "Nuestra masa casera, con Nutella y frutilla.", { tops: ["nutella", "frutilla"], groups: [sizes(65, 75)] }),
  it("postres", "postres", "Flan con Dulce de Leche", 35, "", { img: "flan", isNew: true }),
  it("postres", "postres", "Volcán & Helado", 45, "Volcán, cobertura de chocolate y dos bochas de helado.", { img: "volcan" }),
  it("postres", "postres", "Brownie & Helado", 35, "Brownie, cobertura de chocolate y dos bochas de helado.", ph("brownie")),
  it("postres", "postres", "Oreo & Helado", 30, "Galletitas Oreo trituradas, cobertura de chocolate y dos bochas de helado.", { img: "oreo" }),
  it("postres", "postres", "Helado", 25, "", { img: "helado" }),

  // ───────── BEBIDAS
  ...([
    ["cervezas", "Heineken Draft", 17], ["cervezas", "Heineken 3/4", 25], ["cervezas", "Heineken Silver 3/4", 25],
    ["cervezas", "Heineken 250ml", 13], ["cervezas", "Heineken 0% 350ml", 18], ["cervezas", "Amstel 330ml", 15],
    ["cervezas", "Amstel 3/4", 25], ["cervezas", "Sol 330ml", 15], ["cervezas", "Sol 3/4", 25],
    ["cervezas", "Paulaner 500ml", 25], ["cervezas", "Sajonia 640ml", 30], ["cervezas", "Miller 3/4", 25],
    ["cervezas", "Corona 3/4", 25], ["cervezas", "Original 3/4", 25],
    ["sin", "Jugo Natural (vaso)", 18], ["sin", "Jugo Natural (jarra)", 65], ["sin", "Jugo Envasado 1L", 20],
    ["sin", "Agua s/gas 500ml", 10], ["sin", "Agua c/gas 500ml", 10], ["sin", "Monster Energy 473ml", 22],
    ["sin", "Café", 13], ["sin", "Gaseosas 500ml", 12], ["sin", "Gaseosas 2L", 20],
  ] as [string, string, number][]).map(([s, n, p]) => it("bebidas", s, n, p)),
];

export const SECTIONS: { id: SectionId; label: string; img: string }[] = [
  { id: "pizzas", label: "Pizzas", img: "margherita" },
  { id: "burgers", label: "Burgers", img: "smash" },
  { id: "texmex", label: "Tex-Mex", img: "nachos" },
  { id: "entradas", label: "Entradas", img: "fbasket" },
  { id: "salads", label: "Salads & Wraps", img: "wrap" },
  { id: "sandwiches", label: "Sandwiches", img: "r-crispy" },
  { id: "specials", label: "PIZZART Specials", img: "steak" },
  { id: "postres", label: "Postres", img: "flan" },
  { id: "bebidas", label: "Bebidas", img: "beer" },
];

export const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
export const inSub = (s: SectionId, sub: string) => PRODUCTS.filter((p) => p.section === s && p.sub === sub);
