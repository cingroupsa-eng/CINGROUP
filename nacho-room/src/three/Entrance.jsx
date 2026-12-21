import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Sparkles } from '@react-three/drei'
import { ROOM, LAYOUT } from '../data/room'
import { scene } from '../lib/store'
import { lit } from './lit'
import { Box, Glow, Plane } from './parts'

const FONT = import.meta.env.BASE_URL + 'fonts/chakra-700.woff'
const hz = ROOM.d / 2
const H = ROOM.h

/* ---------- entrance: corridor + door ---------- */
export function Corridor() {
  const ref = useRef()
  const { door } = LAYOUT
  const cx = (door.x0 + door.x1) / 2
  const len = 7.5
  useFrame(() => {
    if (ref.current) ref.current.visible = scene.corridor > 0.01
  })
  return (
    <group ref={ref}>
      {/* outer face of the front wall */}
      {[[cx - 1.3, door.x0], [door.x1, cx + 1.3]].map(([a, b], i) => (
        <Plane key={i} p={[(a + b) / 2, H / 2, hz + 0.12]} s={[b - a, H]} c="#0d1020" r={0.8} />
      ))}
      <Plane p={[cx, (door.h + H) / 2, hz + 0.12]} s={[door.x1 - door.x0, H - door.h]} c="#0d1020" />
      {/* corridor floor / ceiling / walls */}
      <Plane p={[cx, 0, hz + len / 2]} s={[2.6, len]} rot={[-Math.PI / 2, 0, 0]} c="#090b14" r={0.35} />
      <Plane p={[cx, H, hz + len / 2]} s={[2.6, len]} rot={[Math.PI / 2, 0, 0]} c="#070910" />
      <Plane p={[cx - 1.3, H / 2, hz + len / 2]} s={[len, H]} rot={[0, Math.PI / 2, 0]} c="#0b0e1a" />
      <Plane p={[cx + 1.3, H / 2, hz + len / 2]} s={[len, H]} rot={[0, -Math.PI / 2, 0]} c="#0b0e1a" />
      {/* door frame glow */}
      <Glow p={[door.x0 - 0.05, door.h / 2, hz + 0.13]} s={[0.012, door.h, 0.01]} k={3} color="#2f7bff" floor={1} />
      <Glow p={[door.x1 + 0.05, door.h / 2, hz + 0.13]} s={[0.012, door.h, 0.01]} k={3} color="#2f7bff" floor={1} />
      <Glow p={[cx, door.h + 0.05, hz + 0.13]} s={[door.x1 - door.x0 + 0.112, 0.012, 0.01]} k={3} color="#2f7bff" floor={1} />
      {/* light leak under the door */}
      <Glow p={[cx, 0.006, hz + 0.16]} s={[door.x1 - door.x0 - 0.04, 0.004, 0.05]} k={4} color="#5cc8ff" floor={1} />
      {/* floor guide strips */}
      {[-1.25, 1.25].map((dx) => (
        <Glow key={dx} p={[cx + dx, 0.01, hz + len / 2]} s={[0.01, 0.01, len]} k={1.6} color="#2f7bff" floor={1} />
      ))}
      <pointLight color="#2f7bff" intensity={2.2} distance={4} decay={1.5} position={[cx, 1.6, hz + 1.2]} />
      <pointLight color="#3d5cff" intensity={1.2} distance={5} decay={1.5} position={[cx, 2.2, hz + 4.5]} />
      <Sparkles count={70} scale={[2.4, 2.4, 6]} position={[cx, 1.3, hz + 3.6]} size={2.2} speed={0.25} opacity={0.6} color="#7fb2ff" />
    </group>
  )
}

export function Door() {
  const ref = useRef()
  const { door } = LAYOUT
  const w = door.x1 - door.x0 - 0.02
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = scene.door * 1.72
  })
  return (
    <group ref={ref} position={[door.x0 + 0.01, 0, hz + 0.1]}>
      <group position={[w / 2, door.h / 2 - 0.01, 0]}>
        <Box p={[0, 0, 0]} s={[w, door.h - 0.03, 0.04]} c="#141824" r={0.45} />
        {/* inset grooves */}
        {[-0.5, 0.15].map((y) => (
          <Box key={y} p={[0, y, 0.021]} s={[w - 0.16, 0.006, 0.002]} c="#0a0c12" />
        ))}
        {/* lever handle (both sides) */}
        {[1, -1].map((s) => (
          <group key={s} position={[w / 2 - 0.08, -0.05, s * 0.03]}>
            <Box p={[0, 0, 0]} s={[0.03, 0.08, 0.012]} c="#9aa3b5" m={0.9} r={0.25} />
            <Box p={[-0.045, 0.015, s * 0.018]} s={[0.11, 0.016, 0.016]} c="#b5bdcc" m={0.9} r={0.2} />
          </group>
        ))}
        {/* nameplate */}
        <Text font={FONT} position={[0, 0.42, 0.024]} fontSize={0.06} letterSpacing={0.3} anchorX="center">
          NACHO
          <meshStandardMaterial ref={lit(3, { floor: 1 })} color="#000" emissive="#5cc8ff" emissiveIntensity={0} toneMapped={false} />
        </Text>
      </group>
    </group>
  )
}

