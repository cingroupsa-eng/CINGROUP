import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Text } from '@react-three/drei'
import { ROOM, LAYOUT } from '../../data/room'
import { M, tex } from '../materials'
import { curtainGeometry, lathe } from '../geo'
import { RBox, Glow, Plane, Pick, Wash, HideAbove } from '../parts'
import { lit } from '../lit'
import { scene } from '../../lib/store'

const FONT = import.meta.env.BASE_URL + 'fonts/chakra-700.woff'
const hx = ROOM.w / 2
const hz = ROOM.d / 2
const H = ROOM.h
const high = () => scene.quality === 'high'

/* ---------- shell: plaster walls, oak floor, ceiling with indirect cove ---------- */
function Shell() {
  const { door } = LAYOUT
  const front = [
    { x0: -hx, x1: door.x0, y0: 0, y1: H },
    { x0: door.x1, x1: hx, y0: 0, y1: H },
    { x0: door.x0, x1: door.x1, y0: door.h, y1: H },
  ]
  const floorMat = useMemo(() => ({ map: tex.floor(), roughness: 0.5, bumpMap: tex.floor(), bumpScale: 0.6, envMapIntensity: 0.6 }), [])
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[ROOM.w, ROOM.d]} rot={[-Math.PI / 2, 0, 0]} mat={floorMat} />
      <Plane p={[0, H, 0]} s={[ROOM.w, ROOM.d]} rot={[Math.PI / 2, 0, 0]} mat={M.plaster('#f2efe9')} />
      {/* navy feature wall + graphite walls (matte plaster) */}
      <Plane p={[0, H / 2, -hz]} s={[ROOM.w, H]} mat={M.plaster('#1a2c5c')} />
      <Plane p={[-hx, H / 2, 0]} s={[ROOM.d, H]} rot={[0, Math.PI / 2, 0]} mat={M.plaster('#474a53')} />
      <Plane p={[hx, H / 2, 0]} s={[ROOM.d, H]} rot={[0, -Math.PI / 2, 0]} mat={M.plaster('#474a53')} />
      {front.map((f, i) => (
        <Plane key={i} p={[(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, hz]} s={[f.x1 - f.x0, f.y1 - f.y0]} rot={[0, Math.PI, 0]} mat={M.plaster('#474a53')} />
      ))}
      {/* shadow-gap skirting */}
      <RBox p={[0, 0.035, -hz + 0.008]} s={[ROOM.w, 0.07, 0.016]} radius={0.003} mat={M.satinBlack()} />
      <RBox p={[-hx + 0.008, 0.035, 0]} s={[0.016, 0.07, ROOM.d]} radius={0.003} mat={M.satinBlack()} />
      <RBox p={[hx - 0.008, 0.035, 0.95]} s={[0.016, 0.07, 1.9]} radius={0.003} mat={M.satinBlack()} />
      {/* door casing */}
      <RBox p={[door.x0 - 0.025, door.h / 2, hz + 0.06]} s={[0.05, door.h, 0.14]} radius={0.006} mat={M.satinBlack()} />
      <RBox p={[door.x1 + 0.025, door.h / 2, hz + 0.06]} s={[0.05, door.h, 0.14]} radius={0.006} mat={M.satinBlack()} />
      <RBox p={[(door.x0 + door.x1) / 2, door.h + 0.025, hz + 0.06]} s={[door.x1 - door.x0 + 0.1, 0.05, 0.14]} radius={0.006} mat={M.satinBlack()} />
      <HideAbove y={H - 0.05}><Cove /></HideAbove>
    </group>
  )
}

/** Dropped gypsum border with a hidden LED washing the ceiling (luxury indirect light). */
function Cove() {
  const b = 0.32 // border width
  const y = H - 0.06
  const white = M.plaster('#f2efe9')
  const strips = [
    [[0, y, -hz + b / 2], [ROOM.w, 0.12, b]],
    [[0, y, hz - b / 2], [ROOM.w, 0.12, b]],
    [[-hx + b / 2, y, 0], [b, 0.12, ROOM.d - 2 * b]],
    [[hx - b / 2, y, 0], [b, 0.12, ROOM.d - 2 * b]],
  ]
  const ledY = H - 0.115
  return (
    <group>
      {strips.map(([p, s], i) => (
        <RBox key={i} p={p} s={s} radius={0.01} mat={white} shadow={false} />
      ))}
      {/* LED line along the inner lip (seen as a soft line of light) */}
      <Glow p={[0, ledY, -hz + b]} s={[ROOM.w - 2 * b, 0.008, 0.008]} k={3} accent={0} />
      <Glow p={[0, ledY, hz - b]} s={[ROOM.w - 2 * b, 0.008, 0.008]} k={3} accent={0.5} />
      <Glow p={[-hx + b, ledY, 0]} s={[0.008, 0.008, ROOM.d - 2 * b]} k={3} accent={0.25} />
      <Glow p={[hx - b, ledY, 0]} s={[0.008, 0.008, ROOM.d - 2 * b]} k={3} accent={0.75} />
      {/* the wash itself: gradients on the ceiling fading inward from each LED line */}
      <Wash p={[0, H - 0.002, -hz + b + 0.35]} s={[ROOM.w - 2 * b, 0.7]} rot={[Math.PI / 2, 0, 0]} k={0.45} accent={0} />
      <Wash p={[0, H - 0.002, hz - b - 0.35]} s={[ROOM.w - 2 * b, 0.7]} rot={[Math.PI / 2, 0, Math.PI]} k={0.45} accent={0.5} />
      <Wash p={[-hx + b + 0.35, H - 0.002, 0]} s={[ROOM.d - 2 * b, 0.7]} rot={[Math.PI / 2, 0, -Math.PI / 2]} k={0.45} accent={0.25} />
      <Wash p={[hx - b - 0.35, H - 0.002, 0]} s={[ROOM.d - 2 * b, 0.7]} rot={[Math.PI / 2, 0, Math.PI / 2]} k={0.45} accent={0.75} />
      <pointLight ref={lit(0.8, { accent: 0.4 })} position={[0, H - 0.3, 0]} distance={3.2} decay={1.6} />
      {/* recessed warm downlights in the border */}
      {[[-1.2, -1.5], [1.2, -1.5], [-1.2, 1.5], [1.2, 1.5]].map(([x, z], i) => (
        <group key={i} position={[x, H - 0.121, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.035, 24]} />
            <meshStandardMaterial ref={lit(3, { warm: true })} color="#111" emissive="#ffe2bf" emissiveIntensity={0} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.001, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.035, 0.045, 24]} />
            <meshStandardMaterial {...M.darkMetal()} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Key light: soft-shadowed warm spot from the ceiling centre + downlight fills. */
function KeyLights() {
  const spot = useRef()
  useLayoutEffect(() => {
    const s = spot.current
    s.target.position.set(-0.4, 0, -0.2)
    s.parent.add(s.target)
  }, [])
  return (
    <group>
      <spotLight
        ref={(o) => { spot.current = o; lit(22, { warm: true })(o) }}
        color="#ffe6c8"
        position={[0.3, H - 0.2, 0.6]}
        angle={1.05}
        penumbra={0.9}
        decay={1.6}
        distance={8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={6}
      />
      <pointLight ref={lit(1.6, { warm: true })} color="#ffe2bf" position={[-0.9, H - 0.4, 1.2]} distance={3.2} decay={1.6} />
      {high() && <pointLight ref={lit(1.3, { warm: true })} color="#ffe2bf" position={[1.1, H - 0.4, -1.3]} distance={3} decay={1.6} />}
    </group>
  )
}

/* ---------- black vertical slat wall behind the desk ---------- */
function SlatWall() {
  const ref = useRef()
  const x0 = -hx + 0.05
  const x1 = 0.42
  const y0 = 0.08
  const y1 = H - 0.13
  const pitch = 0.06
  const count = Math.floor((x1 - x0) / pitch)
  const h = y1 - y0
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    for (let i = 0; i < count; i++) {
      m.makeTranslation(x0 + i * pitch + 0.02, y0 + h / 2, -hz + 0.03)
      ref.current.setMatrixAt(i, m)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count, x0, y0, h])
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow receiveShadow>
        <boxGeometry args={[0.032, h, 0.03]} />
        <meshStandardMaterial {...M.blackOak()} />
      </instancedMesh>
      <RBox p={[(x0 + x1) / 2, y0 + h / 2, -hz + 0.007]} s={[x1 - x0, h, 0.012]} radius={0.002} mat={M.matteBlack()} shadow={false} />
      {/* grazing light from the top of the slats */}
      <Glow p={[(x0 + x1) / 2, y1 + 0.005, -hz + 0.05]} s={[x1 - x0, 0.006, 0.006]} k={2.2} accent={0.15} />
      <Wash p={[(x0 + x1) / 2, y1 - 0.45, -hz + 0.05]} s={[x1 - x0, 0.9]} k={0.35} accent={0.15} />
      {high() && <pointLight ref={lit(0.7, { accent: 0.15 })} position={[-0.6, y1 - 0.1, -hz + 0.2]} distance={1.6} decay={2} />}
    </group>
  )
}

/* ---------- built-in wardrobe (fixed position) ---------- */
function Placard() {
  const { placard: pl } = LAYOUT
  const len = pl.z1 - pl.z0
  const cx = hx - pl.depth / 2
  const cz = (pl.z0 + pl.z1) / 2
  const doors = 3
  const dw = len / doors
  const face = hx - pl.depth
  return (
    <group>
      <RBox p={[cx, pl.h / 2, cz]} s={[pl.depth, pl.h, len]} radius={0.008} mat={M.graphite()} />
      <RBox p={[cx, (pl.h + H) / 2, cz]} s={[pl.depth, H - pl.h, len]} radius={0.004} mat={M.plaster('#f2efe9')} shadow={false} />
      {Array.from({ length: doors }, (_, i) => {
        const z = pl.z0 + dw * (i + 0.5)
        return (
          <group key={i}>
            <RBox p={[face - 0.011, pl.h / 2 + 0.01, z]} s={[0.022, pl.h - 0.05, dw - 0.008]} radius={0.006} mat={{ color: '#2e3139', roughness: 0.55, bumpMap: tex.noise(), bumpScale: 0.1 }} />
            {/* walnut reveal + brushed full-height pull */}
            <RBox p={[face - 0.016, 1.1, z + (i % 2 ? -1 : 1) * (dw / 2 - 0.06)]} s={[0.02, 0.9, 0.016]} radius={0.006} mat={M.brushedSteel()} />
          </group>
        )
      })}
      <RBox p={[face - 0.005, 0.05, cz]} s={[0.012, 0.1, len - 0.01]} radius={0.002} mat={M.satinBlack()} shadow={false} />
      <Glow p={[face - 0.02, pl.h - 0.004, cz]} s={[0.012, 0.008, len - 0.06]} k={2} color="#ffe2bf" warm />
    </group>
  )
}

/* ---------- window with sheer + heavy curtains (right wall) ---------- */
function makeNightTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')
  const sky = g.createLinearGradient(0, 0, 0, 256)
  sky.addColorStop(0, '#060b1d')
  sky.addColorStop(0.7, '#14275e')
  sky.addColorStop(1, '#2c3f7a')
  g.fillStyle = sky
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 18; i++) {
    const w = 14 + Math.random() * 30
    const h = 30 + Math.random() * 90
    const x = Math.random() * 256
    g.fillStyle = '#070b18'
    g.fillRect(x, 256 - h, w, h)
    for (let k = 0; k < 6; k++) {
      g.fillStyle = Math.random() > 0.5 ? 'rgba(255,214,160,0.8)' : 'rgba(140,180,255,0.6)'
      g.fillRect(x + 2 + Math.random() * (w - 4), 256 - h + 4 + Math.random() * (h - 8), 2, 2)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Window() {
  const { window: w } = LAYOUT
  const ww = w.z1 - w.z0
  const wh = w.y1 - w.y0
  const cz = (w.z0 + w.z1) / 2
  const night = useMemo(makeNightTexture, [])
  const sheer = useMemo(() => curtainGeometry(ww * 0.95, H - 0.17, { folds: 9, depth: 0.025, seed: 1 }), [ww])
  const heavyL = useMemo(() => curtainGeometry(0.42, H - 0.17, { folds: 4, depth: 0.05, seed: 2 }), [])
  const heavyR = useMemo(() => curtainGeometry(0.42, H - 0.17, { folds: 4, depth: 0.05, seed: 4 }), [])
  const cy = (H - 0.17) / 2 + 0.02
  const x = hx - 0.012
  return (
    <group>
      {/* night view + frame */}
      <mesh position={[x, (w.y0 + w.y1) / 2, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[ww, wh]} />
        <meshStandardMaterial ref={lit(0.55, { floor: 0.5 })} color="#000" emissive="#ffffff" emissiveMap={night} emissiveIntensity={0} />
      </mesh>
      {[[0, wh / 2], [0, -wh / 2]].map(([, dy], i) => (
        <RBox key={i} p={[x - 0.02, (w.y0 + w.y1) / 2 + dy, cz]} s={[0.05, 0.04, ww + 0.04]} radius={0.006} mat={M.satinBlack()} />
      ))}
      {[-ww / 2, 0, ww / 2].map((dz, i) => (
        <RBox key={i} p={[x - 0.02, (w.y0 + w.y1) / 2, cz + dz]} s={[0.05, wh, 0.04]} radius={0.006} mat={M.satinBlack()} />
      ))}
      <RBox p={[x - 0.07, w.y0 - 0.03, cz]} s={[0.14, 0.025, ww + 0.1]} radius={0.006} mat={M.walnut()} />
      {/* ceiling track */}
      <RBox p={[x - 0.12, H - 0.135, cz]} s={[0.04, 0.02, ww + 1.0]} radius={0.006} mat={M.darkMetal()} />
      {/* sheer, warm white, translucent */}
      <mesh geometry={sheer} position={[x - 0.1, cy, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <meshPhysicalMaterial color="#f3ede2" roughness={0.9} transparent opacity={0.55} side={THREE.DoubleSide} sheen={0.5} sheenColor="#ffffff" depthWrite={false} />
      </mesh>
      {/* heavy charcoal curtains drawn to the sides */}
      {[[heavyL, w.z0 - 0.12], [heavyR, w.z1 + 0.12]].map(([g, z], i) => (
        <mesh key={i} geometry={g} position={[x - 0.15, cy, z]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial {...M.velvet('#2a2d35', '#8a93a8')} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- floating walnut shelves with curated decor (left wall, above the return) ---------- */
function Shelves() {
  const x = -hx + 0.125
  const vase = useMemo(() => lathe([[0, 0], [0.03, 0], [0.05, 0.06], [0.045, 0.12], [0.022, 0.17], [0.026, 0.19], [0, 0.19]]), [])
  const bowl = useMemo(() => lathe([[0, 0], [0.025, 0], [0.06, 0.035], [0.065, 0.05], [0.0, 0.05]]), [])
  return (
    <group>
      {[1.4, 1.82].map((y, i) => (
        <group key={i} position={[x, y, -1.42]}>
          <RBox p={[0, 0, 0]} s={[0.25, 0.035, 0.82]} radius={0.008} mat={M.walnut()} />
          <Glow p={[0.09, -0.019, 0]} s={[0.006, 0.003, 0.78]} k={1.6} color="#ffd9ad" warm />
          {i === 0 ? (
            <Pick id="figuras">
              {/* books (on their side) + sculpture + figure */}
              {[0, 1, 2].map((k) => (
                <RBox key={k} p={[0, 0.03 + k * 0.024, -0.24]} s={[0.17, 0.022, 0.12]} radius={0.003} rot={[0, k * 0.08, 0]} mat={{ color: ['#d8d2c5', '#1b2a57', '#2a2c31'][k], roughness: 0.8 }} />
              ))}
              <mesh position={[0, 0.17, -0.24]} castShadow>
                <torusKnotGeometry args={[0.035, 0.011, 80, 10]} />
                <meshStandardMaterial {...M.brushedSteel()} />
              </mesh>
              <mesh geometry={bowl} position={[0, 0.018, 0.05]} castShadow>
                <meshPhysicalMaterial color="#141416" roughness={0.3} clearcoat={0.7} />
              </mesh>
              <group position={[0, 0.018, 0.27]}>
                <mesh position={[0, 0.05, 0]} castShadow><capsuleGeometry args={[0.025, 0.06, 6, 14]} /><meshPhysicalMaterial color="#2f5fd6" roughness={0.35} clearcoat={0.6} /></mesh>
                <mesh position={[0, 0.125, 0]} castShadow><sphereGeometry args={[0.028, 20, 14]} /><meshPhysicalMaterial color="#e8e4dc" roughness={0.35} clearcoat={0.6} /></mesh>
              </group>
            </Pick>
          ) : (
            <>
              <mesh geometry={vase} position={[0, 0.018, -0.25]} castShadow>
                <meshPhysicalMaterial color="#e9e4da" roughness={0.35} clearcoat={0.5} />
              </mesh>
              {/* game cases standing */}
              {[0, 1, 2, 3, 4].map((k) => (
                <RBox key={k} p={[0, 0.103, 0.02 + k * 0.016]} s={[0.135, 0.17, 0.013]} radius={0.002} mat={{ color: k % 2 ? '#1d3f9c' : '#16171b', roughness: 0.4 }} />
              ))}
              <Planter p={[0, 0.018, 0.28]} s={0.85} />
            </>
          )}
        </group>
      ))}
    </group>
  )
}

export function Planter({ p, s = 1 }) {
  const pot = useMemo(() => lathe([[0, 0], [0.045, 0], [0.06, 0.1], [0.058, 0.11], [0, 0.11]]), [])
  const leaves = useMemo(
    () => Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * Math.PI * 2, t: 0.5 + (i % 3) * 0.25, l: 0.12 + (i % 4) * 0.03 })),
    [],
  )
  return (
    <group position={p} scale={s}>
      <mesh geometry={pot} castShadow>
        <meshPhysicalMaterial color="#1a1b1f" roughness={0.45} clearcoat={0.4} />
      </mesh>
      {leaves.map(({ a, t, l }, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.02, 0.1 + l / 2, Math.sin(a) * 0.02]} rotation={[Math.sin(a) * t, 0, -Math.cos(a) * t]} scale={[0.022, l / 2, 0.006]} castShadow>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color={i % 2 ? '#3f7550' : '#2f5f3f'} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- rug ---------- */
function Rug() {
  return (
    <Pick id="alfombra">
      <group position={[0.15, 0, 0.25]}>
        <RBox p={[0, 0.009, 0]} s={[1.6, 0.018, 2.1]} radius={0.008} mat={{ color: '#3f424b', roughness: 1, bumpMap: tex.weave(), bumpScale: 2.2 }} />
        <RBox p={[0, 0.0105, 0]} s={[1.42, 0.018, 1.92]} radius={0.006} mat={{ color: '#34373f', roughness: 1, bumpMap: tex.noise(), bumpScale: 1.6 }} />
      </group>
    </Pick>
  )
}

/* ---------- wall art: light-box + neon ---------- */
function WallArt() {
  const sym = (k) => ({ ref: lit(k, { warm: true }), color: '#000', emissive: '#dfe8ff', emissiveIntensity: 0, toneMapped: false })
  return (
    <group>
      <Pick id="cartel-neon">
        <Text font={FONT} position={[-0.68, 2.08, -hz + 0.07]} fontSize={0.15} letterSpacing={0.12} anchorX="center" anchorY="middle">
          GAME ON
          <meshStandardMaterial ref={lit(3.2, { accent: 0.62 })} color="#000" emissive="#5cc8ff" emissiveIntensity={0} toneMapped={false} />
        </Text>
      </Pick>
      <Pick id="cuadro-luminoso">
        <group position={[0.8, 1.55, -hz + 0.03]}>
          <RBox p={[0, 0, 0]} s={[0.54, 0.36, 0.045]} radius={0.01} mat={M.satinBlack()} />
          <RBox p={[0, 0, 0.022]} s={[0.48, 0.3, 0.004]} radius={0.004} mat={{ color: '#0b0d14', roughness: 0.3 }} shadow={false} />
          <group position={[0, 0, 0.026]}>
            <mesh position={[-0.165, 0, 0]}><ringGeometry args={[0.033, 0.041, 3]} /><meshStandardMaterial {...sym(2.4)} /></mesh>
            <mesh position={[-0.055, 0, 0]}><ringGeometry args={[0.03, 0.038, 40]} /><meshStandardMaterial {...sym(2.4)} /></mesh>
            {[1, -1].map((s) => (
              <mesh key={s} position={[0.055, 0, 0]} rotation={[0, 0, (s * Math.PI) / 4]}><planeGeometry args={[0.009, 0.085]} /><meshStandardMaterial {...sym(2.4)} /></mesh>
            ))}
            <mesh position={[0.165, 0, 0]}><ringGeometry args={[0.035, 0.043, 4, 1, Math.PI / 4]} /><meshStandardMaterial {...sym(2.4)} /></mesh>
          </group>
        </group>
      </Pick>
    </group>
  )
}

/* ---------- geometric ceiling lamp (4000 K) ---------- */
function CeilingLamp() {
  const ring = useMemo(() => {
    const r = 0.36
    return Array.from({ length: 6 }, (_, i) => {
      const a0 = (i / 6) * Math.PI * 2
      const a1 = ((i + 1) / 6) * Math.PI * 2
      return { p: [((Math.cos(a0) + Math.cos(a1)) * r) / 2, 0, ((Math.sin(a0) + Math.sin(a1)) * r) / 2], rotY: -Math.atan2(Math.sin(a0) + Math.sin(a1), Math.cos(a0) + Math.cos(a1)) + Math.PI / 2, len: r }
    })
  }, [])
  return (
    <Pick id="lampara-techo">
      <group position={[0.1, H - 0.2, 0.15]}>
        {ring.map((s, i) => (
          <group key={i} position={s.p} rotation={[0, s.rotY, 0]}>
            <RBox p={[0, 0, 0]} s={[s.len + 0.012, 0.028, 0.03]} radius={0.008} mat={M.darkMetal()} />
            <mesh position={[0, -0.0145, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[s.len - 0.01, 0.018]} />
              <meshStandardMaterial ref={lit(3, { warm: true })} color="#111" emissive="#fff3e3" emissiveIntensity={0} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos((i * 2 * Math.PI) / 3) * 0.31, 0.04, Math.sin((i * 2 * Math.PI) / 3) * 0.31]}>
            <cylinderGeometry args={[0.0015, 0.0015, 0.08, 4]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        ))}
      </group>
    </Pick>
  )
}

/* ---------- tall plant in the window corner ---------- */
function FloorPlant() {
  const pot = useMemo(() => lathe([[0, 0], [0.13, 0], [0.16, 0.36], [0.155, 0.38], [0, 0.38]]), [])
  const leaves = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ a: i * 2.4, h: 0.45 + (i % 5) * 0.11, t: 0.1 + (i % 3) * 0.11 })), [])
  return (
    <Pick id="plantas">
      <group position={[hx - 0.36, 0, hz - 0.3]}>
        <mesh geometry={pot} castShadow receiveShadow>
          <meshPhysicalMaterial color="#e9e4da" roughness={0.6} clearcoat={0.2} bumpMap={tex.noise()} bumpScale={0.4} />
        </mesh>
        {leaves.map(({ a, h, t }, i) => (
          <group key={i} position={[0, 0.36, 0]} rotation={[Math.sin(a) * t, a, Math.cos(a) * t]}>
            <mesh position={[0, h / 2, 0]} castShadow>
              <cylinderGeometry args={[0.004, 0.006, h, 5]} />
              <meshStandardMaterial color="#4a5c33" roughness={0.8} />
            </mesh>
            <mesh position={[0, h, 0.0]} rotation={[0.6, 0, 0]} scale={[0.09, 0.012, 0.16]} castShadow>
              <sphereGeometry args={[1, 12, 8]} />
              <meshStandardMaterial color={i % 2 ? '#2f6b45' : '#25573a'} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </Pick>
  )
}

/** Architecture: always there (the real room). */
export function Architecture() {
  return (
    <group>
      <Shell />
      <KeyLights />
      <Pick id="paneles"><SlatWall /></Pick>
      <Pick id="placard"><Placard /></Pick>
      <Pick id="cortinas"><Window /></Pick>
    </group>
  )
}

/** Furnishings that appear progressively. */
export function Furnishings() {
  return (
    <group>
      <Pick id="estantes"><Shelves /></Pick>
      <Rug />
      <WallArt />
      <HideAbove y={H - 0.05}><CeilingLamp /></HideAbove>
      <FloorPlant />
    </group>
  )
}
