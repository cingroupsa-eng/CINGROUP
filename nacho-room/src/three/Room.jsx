import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { ROOM, LAYOUT } from '../data/room'
import { scene } from '../lib/store'
import { lit, updateLit } from './lit'
import { makeScreenTexture } from './screenTexture'

const FONT = import.meta.env.BASE_URL + 'fonts/chakra-700.woff'
const hx = ROOM.w / 2
const hz = ROOM.d / 2
const H = ROOM.h

/* ---------- tiny building blocks ---------- */
function Box({ p, s, c = '#111', r = 0.6, m = 0, rot, children, ...rest }) {
  return (
    <mesh position={p} rotation={rot} {...rest}>
      <boxGeometry args={s} />
      {children ?? <meshStandardMaterial color={c} roughness={r} metalness={m} />}
    </mesh>
  )
}

/** Emissive strip that follows the reveal (and optionally the RGB cycle). */
function Glow({ p, s, color = '#2f7bff', k = 3, rgb, floor, rot }) {
  return (
    <mesh position={p} rotation={rot}>
      <boxGeometry args={s} />
      <meshStandardMaterial ref={lit(k, { rgb, floor })} color="#05070d" emissive={color} emissiveIntensity={0} toneMapped={false} />
    </mesh>
  )
}

function Plane({ p, s, rot, c, r = 0.9, side }) {
  return (
    <mesh position={p} rotation={rot}>
      <planeGeometry args={s} />
      <meshStandardMaterial color={c} roughness={r} side={side} />
    </mesh>
  )
}

/* ---------- shell: walls, floor, ceiling ---------- */
function Shell() {
  const { door } = LAYOUT
  const frontPieces = [
    { x0: -hx, x1: door.x0, y0: 0, y1: H },
    { x0: door.x1, x1: hx, y0: 0, y1: H },
    { x0: door.x0, x1: door.x1, y0: door.h, y1: H },
  ]
  return (
    <group>
      {/* floor: dark oak laminate */}
      <Plane p={[0, 0, 0]} s={[ROOM.w, ROOM.d]} rot={[-Math.PI / 2, 0, 0]} c="#3a2f28" r={0.55} />
      {/* ceiling: white */}
      <Plane p={[0, H, 0]} s={[ROOM.w, ROOM.d]} rot={[Math.PI / 2, 0, 0]} c="#f1f2f5" r={0.95} />
      {/* back wall: navy matte (main wall) */}
      <Plane p={[0, H / 2, -hz]} s={[ROOM.w, H]} c="#13244f" />
      {/* side walls: graphite */}
      <Plane p={[-hx, H / 2, 0]} s={[ROOM.d, H]} rot={[0, Math.PI / 2, 0]} c="#2e3139" />
      <Plane p={[hx, H / 2, 0]} s={[ROOM.d, H]} rot={[0, -Math.PI / 2, 0]} c="#2e3139" />
      {/* front wall with door opening (faces inward) */}
      {frontPieces.map((f, i) => (
        <Plane key={i} p={[(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, hz]} s={[f.x1 - f.x0, f.y1 - f.y0]} rot={[0, Math.PI, 0]} c="#2e3139" />
      ))}
      {/* skirting boards */}
      <Box p={[0, 0.04, -hz + 0.006]} s={[ROOM.w, 0.08, 0.012]} c="#0c0d10" />
      <Box p={[-hx + 0.006, 0.04, 0]} s={[0.012, 0.08, ROOM.d]} c="#0c0d10" />
      {/* door jambs (wall thickness) */}
      <Box p={[door.x0 - 0.01, door.h / 2, hz + 0.06]} s={[0.02, door.h, 0.12]} c="#15171c" />
      <Box p={[door.x1 + 0.01, door.h / 2, hz + 0.06]} s={[0.02, door.h, 0.12]} c="#15171c" />
      <Box p={[(door.x0 + door.x1) / 2, door.h + 0.01, hz + 0.06]} s={[door.x1 - door.x0 + 0.04, 0.02, 0.12]} c="#15171c" />
    </group>
  )
}

/* ---------- RGB perimeter cove + geometric ceiling lamp ---------- */
function CeilingLights() {
  const y = H - 0.03
  const ring = useMemo(() => {
    const r = 0.42
    return Array.from({ length: 6 }, (_, i) => {
      const a0 = (i / 6) * Math.PI * 2
      const a1 = ((i + 1) / 6) * Math.PI * 2
      const mx = (Math.cos(a0) + Math.cos(a1)) * r * 0.5
      const mz = (Math.sin(a0) + Math.sin(a1)) * r * 0.5
      return { p: [mx, 0, mz], rotY: -Math.atan2(mz, mx) + Math.PI / 2, len: r }
    })
  }, [])
  return (
    <group>
      {/* perimeter cove strips (RGB) */}
      <Glow p={[0, y, -hz + 0.02]} s={[ROOM.w, 0.02, 0.02]} k={4} rgb={0} />
      <Glow p={[0, y, hz - 0.02]} s={[ROOM.w, 0.02, 0.02]} k={4} rgb={0.5} />
      <Glow p={[-hx + 0.02, y, 0]} s={[0.02, 0.02, ROOM.d]} k={4} rgb={0.25} />
      <Glow p={[hx - 0.02, y, 0]} s={[0.02, 0.02, ROOM.d]} k={4} rgb={0.75} />
      <pointLight ref={lit(1.4, { rgb: 0 })} position={[-1.2, H - 0.15, -1.5]} distance={3.5} decay={1.6} />
      <pointLight ref={lit(1.4, { rgb: 0.5 })} position={[1.2, H - 0.15, 1.5]} distance={3.5} decay={1.6} />

      {/* geometric hexagon lamp, 4000 K neutral white */}
      <group position={[0.1, H - 0.12, 0.1]}>
        {ring.map((s, i) => (
          <mesh key={i} position={s.p} rotation={[0, s.rotY, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, s.len, 8]} />
            <meshStandardMaterial ref={lit(3.2)} color="#222" emissive="#fff1df" emissiveIntensity={0} toneMapped={false} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, Math.PI / 6]}>
          <torusGeometry args={[0.22, 0.012, 8, 6]} />
          <meshStandardMaterial ref={lit(3.2)} color="#222" emissive="#fff1df" emissiveIntensity={0} toneMapped={false} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <Box key={i} p={[Math.cos((i * 2 * Math.PI) / 3) * 0.3, 0.06, Math.sin((i * 2 * Math.PI) / 3) * 0.3]} s={[0.004, 0.12, 0.004]} c="#111" />
        ))}
      </group>
      <pointLight ref={lit(3.4)} position={[0.1, H - 0.35, 0.1]} color="#fff1df" distance={6} decay={1.4} />
    </group>
  )
}

/* ---------- placard (fixed built-in wardrobe) ---------- */
function Placard() {
  const { placard: pl } = LAYOUT
  const len = pl.z1 - pl.z0
  const cx = hx - pl.depth / 2
  const cz = (pl.z0 + pl.z1) / 2
  const doors = 3
  const dw = len / doors
  return (
    <group>
      <Box p={[cx, pl.h / 2, cz]} s={[pl.depth, pl.h, len]} c="#24272f" r={0.7} />
      <pointLight ref={lit(0.9)} color="#7aa6ff" position={[hx - pl.depth - 0.45, 2.1, cz]} distance={2.4} decay={1.4} />
      {/* top bulkhead up to ceiling */}
      <Box p={[cx, (pl.h + H) / 2, cz]} s={[pl.depth, H - pl.h, len]} c="#2e3139" r={0.9} />
      {Array.from({ length: doors }, (_, i) => {
        const z = pl.z0 + dw * (i + 0.5)
        return (
          <group key={i}>
            <Box p={[hx - pl.depth - 0.011, pl.h / 2, z]} s={[0.02, pl.h - 0.06, dw - 0.012]} c="#30343e" r={0.42} />
            {/* vertical bar handle */}
            <Box p={[hx - pl.depth - 0.03, 1.05, z + (i % 2 ? -1 : 1) * (dw / 2 - 0.07)]} s={[0.018, 0.5, 0.018]} c="#0d0e11" m={0.6} r={0.3} />
          </group>
        )
      })}
      {/* hidden blue LED washing the doors from the bulkhead */}
      <Glow p={[hx - pl.depth - 0.02, pl.h - 0.01, cz]} s={[0.015, 0.012, len - 0.04]} k={4} />
    </group>
  )
}

/* ---------- black vertical slat panels on the navy wall ---------- */
function SlatPanel({ x0 = -hx + 0.08, x1 = 0.4, y0 = 0.82, y1 = 2.42 }) {
  const ref = useRef()
  const count = Math.floor((x1 - x0) / 0.07)
  const h = y1 - y0
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    for (let i = 0; i < count; i++) {
      m.makeTranslation(x0 + i * 0.07 + 0.02, y0 + h / 2, -hz + 0.02)
      ref.current.setMatrixAt(i, m)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count, x0, y0, h])
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.035, h, 0.025]} />
        <meshStandardMaterial color="#0b0c0f" roughness={0.55} />
      </instancedMesh>
      {/* backing panel */}
      <Box p={[(x0 + x1) / 2, y0 + h / 2, -hz + 0.004]} s={[x1 - x0, h, 0.006]} c="#0a0b0e" />
    </group>
  )
}

/* ---------- gaming zone ---------- */
function Desk() {
  const { desk } = LAYOUT
  const t = desk.top
  const mainW = desk.main.x1 - desk.main.x0
  const mainCx = (desk.main.x0 + desk.main.x1) / 2
  const mz = -hz + desk.main.depth / 2
  const retLen = desk.ret.z1 - desk.ret.z0
  const retCz = (desk.ret.z0 + desk.ret.z1) / 2
  const retCx = -hx + desk.ret.depth / 2
  return (
    <group>
      {/* tops */}
      <Box p={[mainCx, t, mz]} s={[mainW, 0.035, desk.main.depth]} c="#0e0f12" r={0.35} m={0.2} />
      <Box p={[retCx, t, retCz]} s={[desk.ret.depth, 0.035, retLen]} c="#0e0f12" r={0.35} m={0.2} />
      {/* right end panel */}
      <Box p={[desk.main.x1 - 0.015, t / 2, mz]} s={[0.03, t, desk.main.depth]} c="#101115" />
      {/* 2-door cabinet under the return */}
      <Box p={[retCx, t / 2 - 0.01, retCz]} s={[desk.ret.depth - 0.02, t - 0.04, retLen - 0.02]} c="#121318" />
      <Box p={[-hx + desk.ret.depth - 0.005, t / 2, retCz - retLen / 4]} s={[0.012, t - 0.1, retLen / 2 - 0.02]} c="#1a1c22" r={0.4} />
      <Box p={[-hx + desk.ret.depth - 0.005, t / 2, retCz + retLen / 4]} s={[0.012, t - 0.1, retLen / 2 - 0.02]} c="#1a1c22" r={0.4} />
      {/* back modesty panel */}
      <Box p={[mainCx, t / 2, -hz + 0.03]} s={[mainW, t - 0.05, 0.02]} c="#0c0d10" />
      {/* blue LED behind the desk (washes the navy wall) */}
      <Glow p={[mainCx, t + 0.03, -hz + 0.015]} s={[mainW - 0.1, 0.012, 0.012]} k={5} color="#2f7bff" />
      <pointLight ref={lit(1.6)} color="#2f7bff" position={[-0.6, t + 0.15, -hz + 0.12]} distance={2.2} decay={1.5} />
      {/* LED under the desk edge */}
      <Glow p={[mainCx, t - 0.025, -hz + desk.main.depth - 0.02]} s={[mainW - 0.1, 0.006, 0.006]} k={3} rgb={0.1} />
    </group>
  )
}

function Setup() {
  const t = LAYOUT.desk.top + 0.018
  const screenTex = useMemo(() => makeScreenTexture(), [])
  const fanRefs = useRef([])
  useFrame((_, dt) => {
    fanRefs.current.forEach((f) => f && (f.rotation.z += dt * 6))
  })
  const mz = -hz
  return (
    <group>
      {/* XXL mousepad */}
      <Box p={[-0.62, t + 0.002, mz + 0.42]} s={[0.95, 0.004, 0.4]} c="#08090b" r={0.95} />
      <Glow p={[-0.62, t + 0.003, mz + 0.62]} s={[0.95, 0.003, 0.004]} k={2} rgb={0.3} />

      {/* monitor 27" on articulated arm */}
      <group position={[-0.68, 0, mz]}>
        <Box p={[0.0, t + 0.03, 0.08]} s={[0.06, 0.06, 0.05]} c="#16171b" m={0.5} r={0.3} />
        <Box p={[0.0, t + 0.2, 0.08]} s={[0.025, 0.34, 0.025]} c="#16171b" m={0.6} r={0.3} />
        <Box p={[0.0, t + 0.37, 0.15]} s={[0.025, 0.025, 0.16]} c="#16171b" m={0.6} r={0.3} rot={[0.4, 0, 0]} />
        {/* panel */}
        <group position={[0, 1.06, 0.24]} rotation={[-0.03, 0, 0]}>
          <Box p={[0, 0, -0.012]} s={[0.63, 0.37, 0.022]} c="#0a0b0d" r={0.4} />
          <mesh position={[0, 0.005, 0.0]}>
            <planeGeometry args={[0.6, 0.338]} />
            <meshStandardMaterial ref={lit(1.15, { floor: 0.0 })} color="#000" emissive="#ffffff" emissiveMap={screenTex} emissiveIntensity={0} toneMapped={false} />
          </mesh>
          {/* ambient back-glow */}
          <Glow p={[0, 0, -0.03]} s={[0.5, 0.28, 0.004]} k={1.6} rgb={0.6} />
        </group>
      </group>

      {/* RGB mechanical keyboard */}
      <group position={[-0.72, t + 0.012, mz + 0.4]}>
        <Glow p={[0, -0.004, 0]} s={[0.45, 0.012, 0.15]} k={2.2} rgb={0.0} />
        <Box p={[0, 0.002, 0]} s={[0.44, 0.022, 0.14]} c="#101114" r={0.5} />
        <Glow p={[0, 0.0135, 0]} s={[0.41, 0.002, 0.11]} k={0.35} rgb={0.2} />
      </group>
      {/* mouse */}
      <group position={[-0.32, t + 0.016, mz + 0.42]}>
        <mesh scale={[0.035, 0.018, 0.06]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#0d0e11" roughness={0.4} />
        </mesh>
        <Glow p={[0, 0.006, -0.045]} s={[0.04, 0.004, 0.01]} k={2} rgb={0.4} />
      </group>

      {/* headset on stand */}
      <group position={[-1.12, t, mz + 0.22]}>
        <Box p={[0, 0.005, 0]} s={[0.1, 0.01, 0.1]} c="#111" />
        <Box p={[0, 0.14, 0]} s={[0.018, 0.28, 0.018]} c="#111" m={0.6} r={0.3} />
        <mesh position={[0, 0.27, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.085, 0.012, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#15161a" />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0.2, s * 0.085]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.035, 20]} />
              <meshStandardMaterial color="#111216" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, s * 0.019]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.03, 0.004, 6, 24]} />
              <meshStandardMaterial ref={lit(3, { rgb: 0.55 })} color="#000" emissive="#2f7bff" emissiveIntensity={0} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* RGB desk ambient lamp */}
      <group position={[-1.45, t, mz + 0.18]}>
        <Box p={[0, 0.01, 0]} s={[0.08, 0.02, 0.08]} c="#111" />
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.24, 16]} />
          <meshStandardMaterial ref={lit(2.6, { rgb: 0.15 })} color="#000" emissive="#2f7bff" emissiveIntensity={0} toneMapped={false} transparent opacity={0.9} />
        </mesh>
        <pointLight ref={lit(0.5, { rgb: 0.15 })} position={[0, 0.2, 0.05]} distance={1.4} />
      </group>

      {/* PC gamer tower — glass side + 3 ARGB fans */}
      <group position={[0.2, t, mz + 0.27]}>
        <Box p={[0, 0.24, 0]} s={[0.22, 0.48, 0.44]} c="#0b0c0f" r={0.35} m={0.3} />
        {/* glass side (faces the room, -x) */}
        <mesh position={[-0.112, 0.24, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.42, 0.44]} />
          <meshPhysicalMaterial color="#0f1730" roughness={0.05} metalness={0.1} transmission={0} transparent opacity={0.55} />
        </mesh>
        {[0.37, 0.24, 0.11].map((y, i) => (
          <group key={i} position={[0, y, 0.222]}>
            <mesh>
              <torusGeometry args={[0.052, 0.008, 8, 32]} />
              <meshStandardMaterial ref={lit(4, { rgb: i * 0.12 })} color="#000" emissive="#2f7bff" emissiveIntensity={0} toneMapped={false} />
            </mesh>
            <mesh ref={(m) => (fanRefs.current[i] = m)}>
              <circleGeometry args={[0.045, 7]} />
              <meshStandardMaterial color="#14151a" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        <pointLight ref={lit(0.7, { rgb: 0.12 })} position={[-0.05, 0.25, 0.35]} distance={1.2} />
      </group>
    </group>
  )
}

/* PS5-style vertical console + controller stand + auxiliary furniture on the desk return */
function ConsoleCorner() {
  const t = LAYOUT.desk.top + 0.018
  const x = -hx + 0.25
  return (
    <group>
      <group position={[x, t, -1.4]}>
        {/* vertical stand */}
        <Box p={[0, 0.01, 0]} s={[0.12, 0.02, 0.26]} c="#0d0e11" />
        {/* black core */}
        <Box p={[0, 0.2, 0]} s={[0.06, 0.38, 0.2]} c="#0a0a0c" r={0.3} />
        {/* white shells */}
        {[-1, 1].map((s) => (
          <Box key={s} p={[s * 0.04, 0.205, 0]} s={[0.018, 0.4, 0.24]} c="#eef0f4" r={0.35} rot={[0, 0, s * 0.02]} />
        ))}
        <Glow p={[0, 0.2, 0.101]} s={[0.012, 0.32, 0.004]} k={3} color="#5cc8ff" />
      </group>
      {/* controller stand with two pads */}
      <group position={[x, t, -1.12]}>
        <Box p={[0, 0.01, 0]} s={[0.12, 0.02, 0.12]} c="#0d0e11" />
        {[0.05, 0.13].map((y, i) => (
          <group key={i} position={[0, y, 0]} rotation={[0, Math.PI / 2, 0.15]}>
            <mesh scale={[0.075, 0.025, 0.05]}>
              <sphereGeometry args={[1, 16, 10]} />
              <meshStandardMaterial color={i ? '#0f1012' : '#eceef2'} roughness={0.4} />
            </mesh>
            <Glow p={[0, 0.02, -0.03]} s={[0.04, 0.004, 0.004]} k={2.5} color="#5cc8ff" />
          </group>
        ))}
      </group>
    </group>
  )
}

/* Floating black shelves with LED underlight, figures and plants (left wall above the return) */
function Shelves() {
  const x = -hx + 0.12
  return (
    <group>
      {[1.38, 1.78].map((y, i) => (
        <group key={i} position={[x, y, -1.42]}>
          <Box p={[0, 0, 0]} s={[0.24, 0.03, 0.8]} c="#0c0d10" r={0.4} />
          <Glow p={[0.1, -0.018, 0]} s={[0.006, 0.004, 0.76]} k={3} color="#2f7bff" />
          {i === 0 ? (
            <>
              {/* small low-poly figures */}
              <mesh position={[0.0, 0.09, -0.22]}><octahedronGeometry args={[0.07]} /><meshStandardMaterial color="#2f7bff" metalness={0.6} roughness={0.25} /></mesh>
              <mesh position={[0.0, 0.08, 0.0]}><dodecahedronGeometry args={[0.06]} /><meshStandardMaterial color="#d8dde8" roughness={0.3} /></mesh>
              <mesh position={[0.0, 0.1, 0.22]}><capsuleGeometry args={[0.035, 0.09, 4, 10]} /><meshStandardMaterial color="#c43c6b" roughness={0.35} /></mesh>
            </>
          ) : (
            <>
              <Plant p={[0, 0.015, -0.25]} scale={0.8} />
              {/* stacked game cases */}
              {[0, 1, 2, 3].map((k) => (
                <Box key={k} p={[0, 0.1, 0.05 + k * 0.02]} s={[0.15, 0.17, 0.014]} c={k % 2 ? '#1b3e9e' : '#111'} r={0.4} />
              ))}
            </>
          )}
        </group>
      ))}
      <pointLight ref={lit(0.6)} color="#2f7bff" position={[-hx + 0.3, 1.3, -1.42]} distance={1.2} />
    </group>
  )
}

function Plant({ p, scale = 1 }) {
  return (
    <group position={p} scale={scale}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.055, 0.045, 0.12, 16]} />
        <meshStandardMaterial color="#121317" roughness={0.6} />
      </mesh>
      {[[0, 0.17, 0, 0.07], [0.04, 0.21, 0.02, 0.05], [-0.035, 0.2, -0.02, 0.05]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <icosahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color={i ? '#2f6b44' : '#24573a'} roughness={0.8} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/* Neon GAME ON sign + light-box with controller symbols */
function WallDecor() {
  return (
    <group>
      <Text font={FONT} position={[-0.68, 2.1, -hz + 0.06]} fontSize={0.17} letterSpacing={0.08} anchorX="center" anchorY="middle">
        GAME ON
        <meshStandardMaterial ref={lit(4.5, { rgb: 0.62 })} color="#000" emissive="#5cc8ff" emissiveIntensity={0} toneMapped={false} />
      </Text>
      {/* light-box between desk and placard */}
      <group position={[0.8, 1.55, -hz + 0.03]}>
        <Box p={[0, 0, 0]} s={[0.52, 0.34, 0.04]} c="#06070a" />
        <group position={[0, 0, 0.022]}>
          <mesh position={[-0.18, 0, 0]}><ringGeometry args={[0.035, 0.045, 3]} /><meshStandardMaterial ref={lit(4)} color="#000" emissive="#40e0b0" emissiveIntensity={0} toneMapped={false} /></mesh>
          <mesh position={[-0.06, 0, 0]}><ringGeometry args={[0.032, 0.042, 32]} /><meshStandardMaterial ref={lit(4)} color="#000" emissive="#ff4d6d" emissiveIntensity={0} toneMapped={false} /></mesh>
          <group position={[0.06, 0, 0]}>
            {[1, -1].map((s) => (
              <mesh key={s} rotation={[0, 0, (s * Math.PI) / 4]}><planeGeometry args={[0.012, 0.09]} /><meshStandardMaterial ref={lit(4)} color="#000" emissive="#6aa8ff" emissiveIntensity={0} toneMapped={false} /></mesh>
            ))}
          </group>
          <mesh position={[0.18, 0, 0]}><ringGeometry args={[0.038, 0.048, 4, 1, Math.PI / 4]} /><meshStandardMaterial ref={lit(4)} color="#000" emissive="#ff7ad9" emissiveIntensity={0} toneMapped={false} /></mesh>
        </group>
      </group>
    </group>
  )
}

/* Gaming chair */
function Chair() {
  return (
    <group position={[-0.68, 0, -0.98]} rotation={[0, 0.22, 0]}>
      {/* star base */}
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <Box p={[0.15, 0.06, 0]} s={[0.3, 0.03, 0.04]} c="#0d0e11" m={0.5} r={0.35} />
          <mesh position={[0.29, 0.03, 0]}><sphereGeometry args={[0.028, 10, 8]} /><meshStandardMaterial color="#0a0a0b" /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.025, 0.03, 0.36, 12]} /><meshStandardMaterial color="#1c1d21" metalness={0.7} roughness={0.3} /></mesh>
      {/* seat */}
      <Box p={[0, 0.47, 0]} s={[0.52, 0.1, 0.5]} c="#121317" r={0.75} />
      {/* backrest */}
      <group position={[0, 0.95, 0.24]} rotation={[-0.12, 0, 0]}>
        <Box p={[0, 0, 0]} s={[0.5, 0.86, 0.1]} c="#121317" r={0.75} />
        <Box p={[0, 0.48, 0]} s={[0.3, 0.14, 0.09]} c="#121317" r={0.75} />
        {[-0.17, 0.17].flatMap((x) => [-0.052, 0.052].map((z) => (
          <Box key={`${x}${z}`} p={[x, 0, z]} s={[0.03, 0.8, 0.005]} c="#2f7bff" r={0.5} />
        )))}
        <Box p={[0, 0.1, -0.055]} s={[0.2, 0.12, 0.02]} c="#0b0c0f" r={0.85} />
      </group>
      {/* armrests */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 0.27, 0.6, 0]} s={[0.03, 0.22, 0.04]} c="#0d0e11" />
          <Box p={[s * 0.27, 0.72, -0.02]} s={[0.07, 0.03, 0.26]} c="#16171b" />
        </group>
      ))}
    </group>
  )
}

/* ---------- rest zone ---------- */
function Bed() {
  const { bed } = LAYOUT
  const w = bed.x1 - bed.x0
  const l = bed.z1 - bed.z0
  const cx = (bed.x0 + bed.x1) / 2
  const cz = (bed.z0 + bed.z1) / 2
  return (
    <group>
      {/* platform frame */}
      <Box p={[cx, 0.15, cz]} s={[w, 0.26, l]} c="#0d0e11" r={0.5} />
      {/* under-bed glow */}
      <Glow p={[cx, 0.02, bed.z0 + 0.02]} s={[w - 0.1, 0.008, 0.008]} k={2.5} color="#2f7bff" />
      <pointLight ref={lit(0.6)} color="#2f7bff" position={[cx, 0.06, bed.z0 - 0.1]} distance={1.2} />
      {/* mattress */}
      <Box p={[cx, 0.36, cz]} s={[w - 0.06, 0.18, l - 0.06]} c="#d9dce3" r={0.9} />
      {/* duvet: navy with black band */}
      <Box p={[cx, 0.465, cz - 0.22]} s={[w - 0.02, 0.06, l - 0.5]} c="#16295e" r={0.95} />
      <Box p={[cx, 0.468, bed.z0 + 0.28]} s={[w, 0.065, 0.32]} c="#0b0c10" r={0.95} />
      {/* pillows */}
      <Box p={[cx - 0.2, 0.53, bed.z1 - 0.22]} s={[0.42, 0.1, 0.26]} c="#0f1014" r={0.95} rot={[0.25, 0, 0]} />
      <Box p={[cx + 0.21, 0.53, bed.z1 - 0.22]} s={[0.4, 0.1, 0.26]} c="#2f5fd6" r={0.95} rot={[0.25, 0, 0]} />
      <Box p={[cx, 0.56, bed.z1 - 0.33]} s={[0.34, 0.14, 0.08]} c="#1b3e9e" r={0.95} rot={[0.35, 0, 0]} />
      {/* upholstered headboard with backlight */}
      <Box p={[cx, 0.85, bed.z1 - 0.04]} s={[w + 0.06, 0.95, 0.06]} c="#16181d" r={0.95} />
      <Glow p={[cx, 1.33, bed.z1 - 0.012]} s={[w, 0.008, 0.008]} k={2.6} color="#5c8dff" />
      <pointLight ref={lit(0.5)} color="#6f8fff" position={[cx, 1.25, bed.z1 - 0.2]} distance={1.6} />

      {/* nightstand + soft lamp + plant */}
      <group position={[bed.x1 + 0.27, 0, bed.z1 - 0.25]}>
        <Box p={[0, 0.25, 0]} s={[0.4, 0.5, 0.38]} c="#0f1014" r={0.5} />
        <Box p={[0, 0.25, -0.192]} s={[0.36, 0.005, 0.005]} c="#2a2d35" />
        <mesh position={[-0.08, 0.6, 0.02]}>
          <sphereGeometry args={[0.08, 24, 16]} />
          <meshStandardMaterial ref={lit(1.6)} color="#111" emissive="#9fb9ff" emissiveIntensity={0} toneMapped={false} />
        </mesh>
        <pointLight ref={lit(0.7)} color="#a9c0ff" position={[-0.08, 0.68, -0.05]} distance={1.5} />
        <Plant p={[0.1, 0.5, 0.05]} scale={0.9} />
      </group>
    </group>
  )
}

function Rug() {
  return (
    <group position={[0.15, 0.006, 0.15]}>
      <Box p={[0, 0, 0]} s={[1.55, 0.012, 2.0]} c="#3a3d45" r={1} />
      <Box p={[0, 0.0005, 0]} s={[1.42, 0.012, 1.87]} c="#30333a" r={1} />
    </group>
  )
}

/* ---------- entrance: corridor + door ---------- */
function Corridor() {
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

function Door() {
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

/* ---------- assembled room ---------- */
export default function Room() {
  const hemi = useRef()
  useFrame((state) => {
    updateLit(state.clock.elapsedTime)
    if (hemi.current) hemi.current.intensity = 0.06 + 0.85 * scene.lights
  })
  return (
    <group>
      <hemisphereLight ref={hemi} args={['#cfe0ff', '#1a1410', 0.06]} />
      <Shell />
      <CeilingLights />
      <Placard />
      <SlatPanel />
      <Desk />
      <Setup />
      <ConsoleCorner />
      <Shelves />
      <WallDecor />
      <Chair />
      <Bed />
      <Rug />
      <Door />
      <Corridor />
    </group>
  )
}
