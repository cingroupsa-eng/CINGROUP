import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PRODUCTS, byId } from "../src/menu.ts";
import { addLine, buildMessage, emptyOrder, missing, count, defaults, gs, sanitize, setQty, total, unitPrice, waLink } from "../src/cart.ts";
import { EXTRA_TOP, pizzaSVG } from "../src/pizza.ts";
import { PIZZA_EXTRAS } from "../src/menu.ts";

const P = (id: string) => byId.get(id)!;

test("la carta tiene 122 productos con id único y precio", () => {
  assert.equal(PRODUCTS.length, 122); assert.equal(byId.size, 122);
  for (const p of PRODUCTS) assert.ok(p.price > 0, p.id);
});
test("todas las imágenes existen y todo extra de pizza tiene ilustración", () => {
  for (const p of PRODUCTS) if (p.img) assert.ok(existsSync(new URL(`../public/img/${p.img}.webp`, import.meta.url)), p.img);
  for (const c of PIZZA_EXTRAS.flatMap((g) => g.choices)) assert.ok(EXTRA_TOP[c.id], c.id);
});
test("el tamaño reemplaza el precio y los extras se suman", () => {
  const p = P("pizza-pepperoni"), s = { ...defaults(p), tamano: ["grande"], quesos: ["catupiry"], vegetales: ["rucula", "choclo"], borde: ["borde-relleno"] };
  assert.equal(unitPrice(p, defaults(p)), 65);
  assert.equal(unitPrice(p, s), 75 + 15 + 16 + 17);
});
test("burger double con extras y salsa", () => {
  const p = P("burgers-classic-burger");
  assert.equal(unitPrice(p, { ...defaults(p), tamano: ["double"], extras: ["extra-burger", "cheddar"], salsas: ["guacamole"] }), 46 + 12 + 7 + 10);
});
test("side incluido no suma, extra side suma 25", () => {
  const p = P("specials-lomito");
  assert.equal(unitPrice(p, defaults(p)), 80);
  assert.equal(unitPrice(p, { ...defaults(p), "extra-side": ["mac-cheese"] }), 105);
});
test("líneas iguales se agrupan, distintas no; cantidades y borrado", () => {
  const p = P("burgers-cheese-burger"), d = defaults(p);
  let l = addLine(addLine([], p.id, d), p.id, d, 2);
  assert.equal(l.length, 1); assert.equal(count(l), 3);
  l = addLine(l, p.id, { ...d, tamano: ["double"] });
  assert.equal(l.length, 2); assert.equal(total(l), 28 * 3 + 40);
  l = setQty(l, l[0].key, 0); assert.equal(total(l), 40);
});
test("sanitize descarta datos corruptos y recompone opciones", () => {
  assert.deepEqual(sanitize("x"), []);
  assert.deepEqual(sanitize([{ id: "no-existe", qty: 1, sel: {} }, { id: "pizza-bacon", qty: -1, sel: {} }, null]), []);
  assert.deepEqual(sanitize([{ id: "pizza-bacon", qty: 2, sel: { tamano: ["gigante"] } }])[0].sel.tamano, ["mediana"]);
});
test("retiro: mensaje completo, sin pedir ni mandar dirección", () => {
  const p = P("pizza-pizzart"), l = addLine([], p.id, { ...defaults(p), tamano: ["grande"], proteinas: ["bacon"] }, 2);
  const o = { ...emptyOrder(), mode: "retiro" as const, zone: "PCC" as const, name: " Ana ", address: "Calle vieja 1", notes: "Sin cebolla & rápido" };
  assert.deepEqual(missing(o), []);
  const m = buildMessage(l, o);
  for (const t of ["*Modalidad:* Retiro en el local", "*Zona:* PCC", "*Nombre:* Ana\n", "• 2 × Pizza PIZZART: Gs. 194.000 (Gs. 97.000 c/u)", "– Grande", "– Proteínas extra: Bacon", "*Total estimado:* Gs. 194.000", "*Observaciones:* Sin cebolla & rápido"]) assert.ok(m.includes(t), t);
  assert.ok(!m.includes("Calle vieja")); assert.ok(!/pedido (confirmado|recibido)/i.test(m));
  const u = new URL(waLink("PCC", m)); assert.equal(u.origin + u.pathname, "https://wa.me/595983780525"); assert.equal(u.searchParams.get("text"), m);
});
test("delivery: exige dirección y referencia, y las manda al número de la zona", () => {
  const l = addLine([], "bebidas-cafe", {});
  const o = { ...emptyOrder(), mode: "delivery" as const, zone: "CDE" as const, name: "Ana" };
  assert.deepEqual(missing(o), ["address", "ref"]); assert.deepEqual(missing(emptyOrder()), ["mode", "zone", "name"]);
  const m = buildMessage(l, { ...o, address: "Av. Prueba 123", ref: "Portón negro" });
  for (const t of ["*Modalidad:* Delivery", "*Zona:* Ciudad del Este", "*Dirección:* Av. Prueba 123", "*Referencia:* Portón negro", "sin el envío", "costo y tiempo de entrega"]) assert.ok(m.includes(t), t);
  assert.ok(waLink("CDE").endsWith("/595983213010"));
});
test("la carta 2.0 conserva los datos de la demo original", () => {
  const h = createHash("sha256").update(JSON.stringify(PRODUCTS.map(({ id, name, desc, price, groups, section, sub }) => ({ id, name, desc, price, groups, section, sub })))).digest("hex");
  assert.equal(h, readFileSync(new URL("./carta.sha256", import.meta.url), "utf8").trim(), "Cambió la carta: si es intencional, actualizá tests/carta.sha256");
});
test("formato guaraníes", () => { assert.equal(gs(1250), "Gs. 1.250.000"); assert.equal(gs(8), "Gs. 8.000"); });
test("la ilustración es determinista", () => assert.equal(pizzaSVG("a", ["bacon"]), pizzaSVG("a", ["bacon"])));
