import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { lit } from './lit'
import { scene, ui } from '../lib/store'

/** Plain box with standard material (kept for small hidden/structural parts). */
export function Box({ p, s, c = '#111', r = 0.6, m = 0, rot, mat, children, ...rest }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow {...rest}>
      <boxGeometry args={s} />
      {children ?? <meshStandardMaterial color={c} roughness={r} metalness={m} {...mat} />}
    </mesh>
  )
}

/** Bevelled box: every visible furniture panel uses this so no edge is razor sharp. */
export function RBox({ p, s, radius = 0.012, rot, mat, physical, children, shadow = true, ...rest }) {
  return (
    <RoundedBox args={s} radius={Math.min(radius, Math.min(...s) / 2 - 1e-4)} smoothness={3} position={p} rotation={rot} castShadow={shadow} receiveShadow {...rest}>
      {children ?? (physical ? <meshPhysicalMaterial {...mat} /> : <meshStandardMaterial {...mat} />)}
    </RoundedBox>
  )
}

/** Hidden LED: emissive strip that follows the reveal and the lighting mode. */
export function Glow({ p, s, color = '#2f7bff', k = 3, accent, warm, floor, rot }) {
  return (
    <mesh position={p} rotation={rot}>
      <boxGeometry args={s} />
      <meshStandardMaterial ref={lit(k, { accent, warm, floor })} color="#05070d" emissive={color} emissiveIntensity={0} toneMapped={false} />
    </mesh>
  )
}

export function Plane({ p, s, rot, c, r = 0.9, side, mat }) {
  return (
    <mesh position={p} rotation={rot} receiveShadow>
      <planeGeometry args={s} />
      <meshStandardMaterial color={c} roughness={r} side={side} {...mat} />
    </mesh>
  )
}

/**
 * Furniture appears progressively during the entrance (scene.build 0 → 1).
 * Each group rises a few centimetres and settles, in `order`.
 */
export function Reveal({ order = 0, total = 8, children }) {
  const ref = useRef()
  useFrame(() => {
    if (!ref.current) return
    const t = Math.min(1, Math.max(0, scene.build * (total + 1.5) - order) / 1.5)
    const e = 1 - (1 - t) ** 3
    ref.current.position.y = (1 - e) * -0.18
    ref.current.scale.setScalar(0.97 + 0.03 * e)
    ref.current.visible = t > 0.001
  })
  return <group ref={ref}>{children}</group>
}

/** Makes a piece of furniture tappable: opens its product sheet. */
export function Pick({ id, children }) {
  return (
    <group
      onClick={(e) => {
        if (e.delta > 6) return // ignore drags
        e.stopPropagation()
        ui.select?.(id)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {children}
    </group>
  )
}

let washTex
function washTexture() {
  if (washTex) return washTex
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const g = c.getContext('2d')
  const img = g.createImageData(128, 256)
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 128; x++) {
      const v = 1 - y / 255 // bright at the source edge (top of texture)
      const e = Math.min(1, Math.min(x, 127 - x) / 28) // soft sides
      const a = Math.pow(v, 2.2) * e * e
      const i = (y * 128 + x) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255
      img.data[i + 3] = a * 255
    }
  g.putImageData(img, 0, 0)
  washTex = new THREE.CanvasTexture(c)
  return washTex
}

/**
 * Fake indirect light: an additive gradient laid on a surface, brightest at the
 * hidden LED and fading away. Cheap, soft, and safe on every GPU.
 */
export function Wash({ p, s, rot, color = '#2f7bff', k = 0.6, accent, warm }) {
  const map = useMemo(washTexture, [])
  return (
    <mesh position={p} rotation={rot} renderOrder={2}>
      <planeGeometry args={s} />
      <meshBasicMaterial ref={lit(k, { accent, warm, fade: true })} map={map} color={color} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

/** Hides ceiling elements while the camera is above the ceiling (dollhouse view). */
export function HideAbove({ y, children }) {
  const ref = useRef()
  useFrame(({ camera }) => {
    if (ref.current) ref.current.visible = camera.position.y < y
  })
  return <group ref={ref}>{children}</group>
}
