// Captures the gallery images and one render per catalogue product from the live 3D room.
// Usage: npm run build && npx vite preview --port 4173 &  then  node scripts/capture-gallery.cjs [gallery|products]
const { chromium } = require('playwright')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const PUB = path.join(__dirname, '..', 'public')
const only = process.argv[2]

const GALLERY = [
  ['setup-rgb', 'premium', [0.05, 1.6, 0.25], [-0.65, 1.0, -1.8]],
  ['overview', 'premium', [3.0, 3.6, 3.9], [-0.1, 0.7, -0.3]],
  ['rest-calm', 'noche', [0.95, 1.45, -0.8], [-1.05, 0.62, 1.05]],
  ['desk-blue', 'gaming', [-0.15, 1.35, -0.75], [-0.75, 1.0, -1.85]],
  ['console', 'premium', [-0.95, 1.55, -0.15], [-1.55, 0.95, -1.4]],
  ['door', 'premium', [1.3, 1.75, 1.55], [-0.6, 0.9, -0.9]],
]

;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const shoot = async (w, h, jobs, dir, q) => {
    const p = await b.newPage({ viewport: { width: w, height: h } })
    await p.goto('http://localhost:4173/?entrar', { waitUntil: 'load' })
    await p.waitForTimeout(3500)
    await p.addStyleTag({ content: '.topbar,.hud,.hotspot,.intro,.bottomnav{display:none!important}' })
    fs.mkdirSync(path.join(PUB, dir), { recursive: true })
    for (const [name, mode, pos, target] of jobs) {
      await p.evaluate(([mode, pos, target]) => {
        const { scene, rig } = window.__nacho
        Object.assign(scene, { rgbMode: mode, build: 1, corridor: 0, lights: 1 })
        rig.camera.position.set(...pos)
        rig.controls.target.set(...target)
        rig.controls.update()
      }, [mode, pos, target])
      await p.waitForTimeout(1000)
      await p.locator('.room-section').screenshot() // warm-up: the first capture after a camera jump can come back black
      await p.waitForTimeout(300)
      const buf = await p.locator('.room-section').screenshot()
      await sharp(buf).webp({ quality: q }).toFile(path.join(PUB, dir, name + '.webp'))
      process.stdout.write('.')
    }
    await p.close()
  }
  if (only !== 'products') await shoot(1280, 800, GALLERY, 'gallery', 82)
  if (only !== 'gallery') {
    const p = await b.newPage()
    await p.goto('http://localhost:4173/?entrar', { waitUntil: 'load' })
    const products = await p.evaluate(() => window.__nacho.products.filter((x) => x.view).map((x) => [x.id, 'premium', x.view.pos, x.view.target]))
    await p.close()
    await shoot(800, 600, products, 'renders', 78)
  }
  console.log('\ndone')
  await b.close()
})()
