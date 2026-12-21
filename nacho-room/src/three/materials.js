import * as THREE from 'three'

/* Procedural PBR textures, generated once on a canvas (no downloads).
   Every function is memoised so materials share GPU textures. */

const cache = new Map()
const memo = (key, fn) => (cache.has(key) ? cache.get(key) : (cache.set(key, fn()), cache.get(key)))

function rng(seed = 1) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = aniso
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Long wood grain lines over a base tone. `planks` > 1 draws a plank floor. */
function drawWood(g, w, h, { base, dark, light, planks = 1, seed = 3 }) {
  const r = rng(seed)
  const ph = h / planks
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph
    const tone = 0.85 + r() * 0.3
    g.fillStyle = base
    g.fillRect(0, y0, w, ph)
    g.fillStyle = `rgba(0,0,0,${(1 - tone) * 0.6})`
    if (tone < 1) g.fillRect(0, y0, w, ph)
    g.fillStyle = `rgba(255,255,255,${Math.max(0, tone - 1) * 0.35})`
    g.fillRect(0, y0, w, ph)
    // grain
    const lines = Math.round(ph / 2.2)
    for (let i = 0; i < lines; i++) {
      const yy = y0 + r() * ph
      const amp = 1 + r() * 3
      const freq = 0.004 + r() * 0.01
      const ph0 = r() * 10
      g.strokeStyle = r() > 0.5 ? dark : light
      g.globalAlpha = 0.08 + r() * 0.22
      g.lineWidth = 0.6 + r() * 1.6
      g.beginPath()
      for (let x = 0; x <= w; x += 8) g.lineTo(x, yy + Math.sin(x * freq + ph0) * amp + Math.sin(x * freq * 3.1) * amp * 0.3)
      g.stroke()
    }
    // occasional knot-like streak
    if (r() > 0.6) {
      g.globalAlpha = 0.18
      g.fillStyle = dark
      g.beginPath()
      g.ellipse(r() * w, y0 + ph / 2, 30 + r() * 40, ph * 0.18, 0, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
    if (planks > 1) {
      g.fillStyle = 'rgba(0,0,0,0.55)'
      g.fillRect(0, y0, w, 1.5)
      // staggered end joints
      g.fillRect(((p * 0.37) % 1) * w, y0, 1.5, ph)
    }
  }
}

export const tex = {
  floor: () => memo('floor', () => canvasTex(1024, 1024, (g, w, h) => drawWood(g, w, h, { base: '#7a5b43', dark: '#3b2717', light: '#a9825f', planks: 8, seed: 11 }), { repeat: [2.2, 2.2] })),
  walnut: () => memo('walnut', () => canvasTex(1024, 256, (g, w, h) => drawWood(g, w, h, { base: '#5a3c28', dark: '#2a180c', light: '#8a6142', seed: 5 }), { repeat: [1, 1] })),
  avellana: () => memo('avellana', () => canvasTex(1024, 256, (g, w, h) => drawWood(g, w, h, { base: '#b38b62', dark: '#7a5534', light: '#d6b48c', seed: 7 }), { repeat: [1, 1] })),
  blackOak: () => memo('blackOak', () => canvasTex(1024, 256, (g, w, h) => drawWood(g, w, h, { base: '#1b1a19', dark: '#050505', light: '#3a3631', seed: 9 }), { repeat: [1, 1] })),
  /** Woven fabric bump (linen / upholstery). */
  weave: () =>
    memo('weave', () =>
      canvasTex(
        256,
        256,
        (g, w, h) => {
          const r = rng(21)
          g.fillStyle = '#808080'
          g.fillRect(0, 0, w, h)
          for (let y = 0; y < h; y += 4)
            for (let x = 0; x < w; x += 4) {
              const v = ((x + y) / 4) % 2 ? 150 : 100
              const n = v + (r() - 0.5) * 40
              g.fillStyle = `rgb(${n},${n},${n})`
              g.fillRect(x, y, 4, 2)
              g.fillStyle = `rgb(${250 - n},${250 - n},${250 - n})`
              g.fillRect(x, y + 2, 4, 2)
            }
        },
        { repeat: [6, 6], srgb: false },
      ),
    ),
  /** Fine noise — leather, plaster, matte paint. */
  noise: () =>
    memo('noise', () =>
      canvasTex(
        256,
        256,
        (g, w, h) => {
          const img = g.createImageData(w, h)
          const r = rng(31)
          for (let i = 0; i < img.data.length; i += 4) {
            const v = 110 + r() * 40
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v
            img.data[i + 3] = 255
          }
          g.putImageData(img, 0, 0)
        },
        { repeat: [4, 4], srgb: false },
      ),
    ),
  /** Brushed-metal streaks (roughness + bump). */
  brushed: () =>
    memo('brushed', () =>
      canvasTex(
        512,
        64,
        (g, w, h) => {
          const r = rng(41)
          g.fillStyle = '#888'
          g.fillRect(0, 0, w, h)
          for (let i = 0; i < 900; i++) {
            const v = 100 + r() * 90
            g.fillStyle = `rgb(${v},${v},${v})`
            g.fillRect(r() * w, r() * h, 20 + r() * 120, 0.6)
          }
        },
        { repeat: [1, 1], srgb: false },
      ),
    ),
}

/* ---------- shared material presets (props spread onto JSX materials) ---------- */
export const M = {
  matteBlack: () => ({ color: '#121214', roughness: 0.62, metalness: 0.05, bumpMap: tex.noise(), bumpScale: 0.15 }),
  satinBlack: () => ({ color: '#0d0d0f', roughness: 0.38, metalness: 0.1 }),
  graphite: () => ({ color: '#2b2e35', roughness: 0.72, bumpMap: tex.noise(), bumpScale: 0.2 }),
  walnut: () => ({ map: tex.walnut(), roughness: 0.48, bumpMap: tex.walnut(), bumpScale: 0.4 }),
  avellana: () => ({ map: tex.avellana(), roughness: 0.5, bumpMap: tex.avellana(), bumpScale: 0.35 }),
  blackOak: () => ({ map: tex.blackOak(), roughness: 0.42, bumpMap: tex.blackOak(), bumpScale: 0.5 }),
  brushedSteel: () => ({ color: '#9aa0a8', metalness: 1, roughness: 0.32, roughnessMap: tex.brushed(), bumpMap: tex.brushed(), bumpScale: 0.2 }),
  darkMetal: () => ({ color: '#2a2c31', metalness: 0.9, roughness: 0.38, roughnessMap: tex.brushed() }),
  linen: (color) => ({ color, roughness: 0.95, bumpMap: tex.weave(), bumpScale: 0.6 }),
  leather: (color = '#141416') => ({ color, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.6, bumpMap: tex.noise(), bumpScale: 0.6 }),
  /** Velvet via sheen (MeshPhysicalMaterial). */
  velvet: (color, sheen = '#6f8fd8') => ({ color, roughness: 0.85, sheen: 1, sheenRoughness: 0.35, sheenColor: sheen, bumpMap: tex.weave(), bumpScale: 0.25 }),
  plaster: (color) => ({ color, roughness: 0.93, bumpMap: tex.noise(), bumpScale: 0.12 }),
}
