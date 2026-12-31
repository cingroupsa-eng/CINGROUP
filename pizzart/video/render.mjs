/** Revela la película: node render.mjs <h|v> <carpeta> [cuadros "a-b" o lista "t1,t2"]. Varios navegadores en paralelo.
 *  En los cortes rápidos toma sub-instantes con obturador de 180° (blend.py los promedia): desenfoque de movimiento real. */
import { createRequire } from "node:module"; import { mkdirSync, writeFileSync, existsSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [fmt, OUT, range = "0-1499"] = process.argv.slice(2);
const V = fmt === "v", FPS = 30, SUB = 6, FAST = [[4.4, 5.35], [11.7, 12.35], [17, 18.1], [19.65, 20.4], [27.55, 28.75], [35.6, 36.6], [40.4, 41.1], [42.7, 43.2]];
mkdirSync(OUT, { recursive: true });
const still = range.includes(","), list = still ? range.split(",").filter(Boolean).map((t) => Math.round(+t * FPS)) : (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(range.split("-").map(Number));
const todo = list.filter((f) => still || !existsSync(`${OUT}/${String(f).padStart(5, "0")}.ok`)); let i = 0;
await Promise.all(Array.from({ length: Math.min(+(process.env.JOBS ?? 4), todo.length) }, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: V ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
  p.on("pageerror", (e) => console.log("ERROR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("consola", m.text()));
  await p.goto("http://127.0.0.1:4182/film.html" + (V ? "?v" : "")); await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
  if (!i) writeFileSync(`${OUT}/cues.json`, JSON.stringify(await p.evaluate(() => window.cues)));
  while (i < todo.length) {
    const f = todo[i++], t = f / FPS, n = String(f).padStart(5, "0"), k = !still && FAST.some(([a, c]) => t >= a && t <= c) ? SUB : 1;
    for (let s = 0; s < k; s++) { await p.evaluate(([x, y]) => window.seek(x, y), [t + (s / SUB) * 0.5 / FPS, t]); await p.screenshot({ path: `${OUT}/${n}${k > 1 ? "_" + s : ""}.jpg`, type: "jpeg", quality: 97 }); }
    if (!still) writeFileSync(`${OUT}/${n}.ok`, "");
  }
  await b.close();
}));
