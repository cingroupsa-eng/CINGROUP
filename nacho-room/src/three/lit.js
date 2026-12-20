import * as THREE from 'three'
import { scene } from '../lib/store'

// Registry of everything whose brightness follows `scene.lights` (the reveal)
// and, optionally, the RGB colour cycle. One useFrame in <Room> drives them all.
const entries = new Map()

/**
 * Ref callback factory.
 *   ref={lit(3)}            -> intensity / emissiveIntensity = 3 * scene.lights
 *   ref={lit(3, { rgb: 0.25 })} -> also colour-cycled with hue offset 0.25
 *   ref={lit(1, { floor: 0.2 })} -> never darker than 20 % (e.g. door light leak)
 */
export function lit(base, opts = {}) {
  return (obj) => {
    if (obj) entries.set(obj, { base, ...opts })
  }
}

const tmp = new THREE.Color()
const BLUE = new THREE.Color('#2f7bff')
const CALM = new THREE.Color('#6a5cff')

export function rgbColor(t, offset, mode, out = tmp) {
  if (mode === 'blue') return out.copy(BLUE)
  if (mode === 'calm') return out.copy(CALM).lerp(BLUE, 0.5 + 0.5 * Math.sin(t * 0.4 + offset * 6.28))
  return out.setHSL((t * 0.06 + offset) % 1, 0.9, 0.55)
}

export function updateLit(t) {
  const k = scene.lights
  const modeDim = scene.rgbMode === 'calm' ? 0.55 : 1
  for (const [obj, e] of entries) {
    const level = Math.max(k, e.floor ?? 0) * (e.rgb !== undefined ? modeDim : 1)
    if (obj.isLight) {
      obj.intensity = e.base * level
      if (e.rgb !== undefined) rgbColor(t, e.rgb, scene.rgbMode, obj.color)
    } else if (obj.isMaterial) {
      obj.emissiveIntensity = e.base * level
      if (e.rgb !== undefined) rgbColor(t, e.rgb, scene.rgbMode, obj.emissive)
    }
  }
}
