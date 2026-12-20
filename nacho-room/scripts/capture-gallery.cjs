// Captures the inspiration-gallery images from the live 3D room.
// Usage: npm run build && npx vite preview --port 4173 & node scripts/capture-gallery.cjs
const { chromium } = require('playwright')
const sharp = (() => { try { return require('sharp') } catch { return null } })()
const path = require('path')
const OUT = path.join(__dirname, '..', 'public', 'gallery')

const SHOTS = [
  ['setup-rgb', 'rgb', { pos: [0.6, 1.62, -0.35], target: [-0.65, 1.0, -1.8] }],
  ['overview', 'rgb', { pos: [3.0, 3.6, 3.9], target: [-0.1, 0.7, -0.3] }],
  ['rest-calm', 'calm', { pos: [0.9, 1.55, -1.2], target: [-1.2, 0.55, 0.9] }],
  ['desk-blue', 'blue', { pos: [-0.15, 1.35, -0.75], target: [-0.75, 1.0, -1.85] }],
  ['console', 'rgb', { pos: [-1.05, 1.5, -0.42], target: [-1.62, 1.12, -1.35] }],
  ['door', 'rgb', { pos: [0.95, 1.6, 3.4], target: [0.6, 1.2, 0] }],
]

;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  await p.goto('http://localhost:4173/?entrar', { waitUntil: 'load' })
  await p.waitForTimeout(3000)
  await p.addStyleTag({ content: '.topbar,.hud,.hotspot,.intro{display:none!important}' })
  for (const [name, mode, v] of SHOTS) {
    await p.evaluate(([mode, v, name]) => {
      const { scene, rig } = window.__nacho
      scene.rgbMode = mode
      scene.corridor = name === 'door' ? 1 : 0
      rig.camera.position.set(...v.pos)
      rig.controls.target.set(...v.target)
      rig.controls.update()
    }, [mode, v, name])
    await p.waitForTimeout(1500)
    const buf = await p.locator('.room-section').screenshot()
    const file = path.join(OUT, name + '.webp')
    if (sharp) await sharp(buf).webp({ quality: 82 }).toFile(file)
    else require('fs').writeFileSync(file.replace('.webp', '.png'), buf)
    console.log('saved', name)
  }
  await b.close()
})()
