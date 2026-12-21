import * as THREE from 'three'
import { scene } from '../lib/store'

// Everything whose brightness follows the reveal (`scene.lights`) and the
// lighting mode registers here; one updateLit() per frame drives them all.
//   ref={lit(3)}                  plain: base × reveal
//   ref={lit(3, { accent: 0.2 })} accent LED: colour + level from the mode (hue offset 0.2 in Gaming)
//   ref={lit(3, { warm: true })}  warm/white light: dimmed in Noche
//   ref={lit(1, { floor: 1 })}    never darker than floor (corridor, door)
const entries = new Map()

export function lit(base, opts = {}) {
  return (obj) => {
    if (obj) entries.set(obj, { base, ...opts })
  }
}

// Per mode: accent colour/level and warm-light level.
export const MODES = {
  premium: { label: 'Premium', accent: 1, warm: 1 },
  noche: { label: 'Noche', accent: 0.75, warm: 0.28 },
  gaming: { label: 'Gaming', accent: 1.15, warm: 0.55 },
}

const BLUE = new THREE.Color('#2f6bff')
const DEEP = new THREE.Color('#2338c9')

function accentColor(t, offset, mode, out) {
  if (mode === 'gaming') return out.setHSL((t * 0.05 + offset) % 1, 0.85, 0.55)
  if (mode === 'noche') return out.copy(DEEP)
  return out.copy(BLUE)
}

export function updateLit(t) {
  const k = scene.lights
  const m = MODES[scene.rgbMode] ?? MODES.premium
  for (const [obj, e] of entries) {
    let level = Math.max(k, e.floor ?? 0)
    if (e.accent !== undefined) level *= m.accent * (scene.rgbMode === 'premium' ? 0.92 + 0.08 * Math.sin(t * 0.6 + e.accent * 9) : 1)
    if (e.warm) level *= m.warm
    if (obj.isLight) {
      obj.intensity = e.base * level
      if (e.accent !== undefined) accentColor(t, e.accent, scene.rgbMode, obj.color)
    } else if (obj.isMaterial && e.fade) {
      obj.opacity = Math.min(1, e.base * level)
      if (e.accent !== undefined) accentColor(t, e.accent, scene.rgbMode, obj.color)
    } else if (obj.isMaterial) {
      obj.emissiveIntensity = e.base * level
      if (e.accent !== undefined) accentColor(t, e.accent, scene.rgbMode, obj.emissive)
    }
  }
}
