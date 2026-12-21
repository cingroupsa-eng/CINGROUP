import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT, ROOM } from '../../data/room'
import { M } from '../materials'
import { lathe, pillowGeometry } from '../geo'
import { RBox, Glow, Pick } from '../parts'
import { lit } from '../lit'
import { makeScreenTexture } from '../screenTexture'
import { Planter } from './Interior'

const hx = ROOM.w / 2
const hz = ROOM.d / 2
const { desk } = LAYOUT
const T = desk.top // top surface height
const TOP = T + 0.016

/* ---------- Corner desk (Politorno-style: black + avellana, 2-door cabinet) ---------- */
function CornerDesk() {
  const mainW = desk.main.x1 - desk.main.x0
  const mainCx = (desk.main.x0 + desk.main.x1) / 2
  const mz = -hz + desk.main.depth / 2
  const retLen = desk.ret.z1 - desk.ret.z0 + desk.main.depth
  const retCz = (desk.ret.z1 + -hz) / 2
  const retCx = -hx + desk.ret.depth / 2
  const doorZ = desk.ret.z0 + (desk.ret.z1 - desk.ret.z0) / 2
  const doorH = T - 0.1
  return (
    <group>
      {/* tops: satin black with avellana edge banding on the front */}
      <RBox p={[mainCx, T, mz]} s={[mainW, 0.032, desk.main.depth]} radius={0.008} mat={M.satinBlack()} />
      <RBox p={[mainCx + 0.25, T, -hz + desk.main.depth + 0.001]} s={[mainW - 0.5, 0.032, 0.012]} radius={0.004} mat={M.avellana()} />
      <RBox p={[retCx, T, retCz]} s={[desk.ret.depth, 0.032, retLen]} radius={0.008} mat={M.satinBlack()} />
      <RBox p={[-hx + desk.ret.depth + 0.001, T, doorZ]} s={[0.012, 0.032, desk.ret.z1 - desk.ret.z0]} radius={0.004} mat={M.avellana()} />

      {/* right leg panel + rear modesty panel (hides every cable) */}
      <RBox p={[desk.main.x1 - 0.02, T / 2, mz]} s={[0.036, T - 0.02, desk.main.depth - 0.02]} radius={0.006} mat={M.satinBlack()} />
      <RBox p={[mainCx, T / 2 + 0.06, -hz + 0.06]} s={[mainW - 0.05, T - 0.16, 0.018]} radius={0.004} mat={M.matteBlack()} />
      {/* cable tray under the top */}
      <RBox p={[mainCx + 0.2, T - 0.08, -hz + 0.16]} s={[1.1, 0.07, 0.12]} radius={0.006} mat={M.matteBlack()} />

      {/* 2-door cabinet under the return (avellana doors, brushed pulls) */}
      <RBox p={[retCx, T / 2 - 0.008, doorZ]} s={[desk.ret.depth - 0.02, T - 0.045, desk.ret.z1 - desk.ret.z0 - 0.01]} radius={0.006} mat={M.satinBlack()} />
      {[-1, 1].map((s) => {
        const dl = (desk.ret.z1 - desk.ret.z0) / 2 - 0.012
        const z = doorZ + (s * (desk.ret.z1 - desk.ret.z0)) / 4
        return (
          <group key={s}>
            <RBox p={[-hx + desk.ret.depth - 0.004, T / 2 - 0.01, z]} s={[0.016, doorH, dl]} radius={0.004} mat={M.avellana()} />
            <RBox p={[-hx + desk.ret.depth + 0.006, T / 2 + 0.14, z - s * (dl / 2 - 0.05)]} s={[0.012, 0.16, 0.012]} radius={0.004} mat={M.brushedSteel()} />
          </group>
        )
      })}
      <RBox p={[retCx, 0.025, doorZ]} s={[desk.ret.depth - 0.06, 0.05, desk.ret.z1 - desk.ret.z0 - 0.06]} radius={0.004} mat={M.matteBlack()} />

      {/* indirect light: blue wash on the navy wall + warm strip under the front edge */}
      <Glow p={[mainCx, T + 0.02, -hz + 0.012]} s={[mainW - 0.12, 0.01, 0.01]} k={4} accent={0.05} />
      <pointLight ref={lit(1.2, { accent: 0.05 })} position={[-0.55, T + 0.25, -hz + 0.18]} distance={1.8} decay={1.8} />
      <Glow p={[mainCx, T - 0.02, -hz + desk.main.depth - 0.03]} s={[mainW - 0.2, 0.004, 0.006]} k={1.2} color="#ffd2a1" warm />
    </group>
  )
}

/* ---------- Monitor 27" on a gas-spring arm (recommended) ---------- */
function Monitor() {
  const screenTex = useMemo(() => makeScreenTexture(), [])
  const z0 = -hz
  return (
    <group position={[-0.66, 0, z0]}>
      {/* clamp + pole + arms in dark brushed metal */}
      <RBox p={[0, TOP + 0.03, 0.07]} s={[0.07, 0.06, 0.08]} radius={0.01} mat={M.darkMetal()} />
      <mesh position={[0, TOP + 0.22, 0.07]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.34, 20]} />
        <meshStandardMaterial {...M.darkMetal()} />
      </mesh>
      <RBox p={[0, TOP + 0.37, 0.15]} s={[0.04, 0.03, 0.18]} radius={0.012} rot={[0.35, 0, 0]} mat={M.darkMetal()} />
      {/* panel */}
      <group position={[0, 1.08, 0.26]} rotation={[-0.04, 0, 0]}>
        <RBox p={[0, 0, -0.018]} s={[0.615, 0.365, 0.03]} radius={0.01} mat={M.satinBlack()} />
        <RBox p={[0, -0.02, -0.045]} s={[0.34, 0.22, 0.04]} radius={0.02} mat={M.satinBlack()} />
        <mesh position={[0, 0.006, -0.002]}>
          <planeGeometry args={[0.598, 0.336]} />
          <meshPhysicalMaterial specularIntensity={0} envMapIntensity={0} ref={lit(0.85)} color="#000" emissive="#ffffff" emissiveMap={screenTex} emissiveIntensity={0} toneMapped={false} roughness={0.5} />
        </mesh>
        {/* soft bias lighting behind the screen */}
        <Glow p={[0, 0, -0.068]} s={[0.4, 0.24, 0.004]} k={1.1} accent={0.6} />
        {/* monitor light bar (warm) */}
        <RBox p={[0, 0.2, 0.0]} s={[0.36, 0.018, 0.03]} radius={0.008} mat={M.darkMetal()} />
        <Glow p={[0, 0.19, 0.012]} s={[0.3, 0.002, 0.003]} k={0.35} color="#fff0dc" warm />
      </group>
      <pointLight ref={lit(0.5, { warm: true })} color="#ffeedd" position={[0, 1.2, 0.4]} distance={1} decay={2} />
    </group>
  )
}

/* ---------- Owned: keyboard (tenkeyless, keycap grid) ---------- */
function Keyboard() {
  const ref = useRef()
  const keys = useMemo(() => {
    const out = []
    const rows = [15, 14, 14, 13, 12]
    rows.forEach((n, r) => {
      for (let i = 0; i < n; i++) out.push([-0.17 + i * 0.0245 + r * 0.004, r])
    })
    return out
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    keys.forEach(([x, r], i) => {
      m.makeTranslation(x, 0.016, -0.05 + r * 0.023)
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [keys])
  return (
    <group position={[-0.7, TOP + 0.006, -hz + 0.42]}>
      <RBox p={[0, 0.006, 0]} s={[0.39, 0.018, 0.135]} radius={0.006} mat={M.darkMetal()} />
      <instancedMesh ref={ref} args={[undefined, undefined, keys.length]} castShadow>
        <boxGeometry args={[0.0215, 0.011, 0.0205]} />
        <meshStandardMaterial color="#17181c" roughness={0.55} />
      </instancedMesh>
      {/* space bar */}
      <RBox p={[0.0, 0.016, 0.066]} s={[0.13, 0.011, 0.02]} radius={0.003} mat={{ color: '#17181c', roughness: 0.55 }} />
      {/* per-key RGB glow between caps */}
      <Glow p={[0, 0.0155, 0.005]} s={[0.37, 0.002, 0.118]} k={0.9} accent={0.2} />
    </group>
  )
}

/* ---------- Owned: mouse ---------- */
function Mouse() {
  return (
    <group position={[-0.34, TOP + 0.004, -hz + 0.43]} rotation={[0, 0.12, 0]}>
      <mesh scale={[0.032, 0.022, 0.062]} castShadow>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#141519" roughness={0.42} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, 0.018, -0.022]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.007, 16]} />
        <meshStandardMaterial color="#2a2b30" roughness={0.6} />
      </mesh>
      <Glow p={[0, 0.006, 0.05]} s={[0.022, 0.003, 0.006]} k={2} accent={0.35} />
    </group>
  )
}

/* ---------- Owned: headphone stand with headphones ---------- */
function HeadphoneStand() {
  const cup = useMemo(() => pillowGeometry(0.075, 0.04, 0.09, { seed: 2 }), [])
  return (
    <group position={[-1.15, TOP, -hz + 0.2]}>
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.06, 0.065, 0.012, 40]} />
        <meshStandardMaterial {...M.brushedSteel()} />
      </mesh>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.29, 16]} />
        <meshStandardMaterial {...M.brushedSteel()} />
      </mesh>
      <RBox p={[0, 0.3, 0]} s={[0.025, 0.018, 0.09]} radius={0.008} mat={M.brushedSteel()} />
      {/* headphones */}
      <mesh position={[0, 0.245, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.085, 0.014, 12, 40, Math.PI]} />
        <meshPhysicalMaterial {...M.leather('#18191d')} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.17, s * 0.088]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={cup} castShadow>
            <meshPhysicalMaterial {...M.leather('#1b1c21')} />
          </mesh>
          <mesh position={[0, -s * 0.024, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.012, 32]} />
            <meshStandardMaterial {...M.darkMetal()} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- Owned: PlayStation vertical stand + console, controllers ---------- */
function ConsoleCorner() {
  const shell = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.lineTo(0.2, 0)
    s.bezierCurveTo(0.235, 0.12, 0.25, 0.3, 0.225, 0.39)
    s.bezierCurveTo(0.21, 0.42, 0.06, 0.42, 0.02, 0.405)
    s.bezierCurveTo(0.035, 0.3, 0.03, 0.1, 0, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 24 })
    g.translate(-0.115, 0, 0)
    return g
  }, [])
  const x = -hx + 0.26
  return (
    <group>
      <Pick id="soporte-ps">
        <group position={[x, TOP, -1.38]} rotation={[0, Math.PI / 2, 0]}>
          {/* stand */}
          <RBox p={[0, 0.012, 0]} s={[0.26, 0.024, 0.13]} radius={0.01} mat={M.matteBlack()} />
          <RBox p={[0, 0.03, 0]} s={[0.2, 0.02, 0.06]} radius={0.008} mat={M.matteBlack()} />
          {/* console: black core between two curved white shells */}
          <RBox p={[0, 0.235, 0]} s={[0.17, 0.37, 0.05]} radius={0.012} mat={M.satinBlack()} />
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={shell} position={[0, 0.03, s * 0.031 - (s > 0 ? 0.0 : 0.012)]} castShadow>
              <meshPhysicalMaterial color="#eef0f3" roughness={0.3} clearcoat={0.6} clearcoatRoughness={0.3} />
            </mesh>
          ))}
          <Glow p={[0, 0.24, 0.027]} s={[0.004, 0.3, 0.003]} k={2.2} color="#5cc8ff" />
        </group>
      </Pick>
      {/* controllers on their charger (recommended) */}
      <Pick id="soporte-controles">
        <group position={[x, TOP, -1.08]}>
          <RBox p={[0, 0.02, 0]} s={[0.1, 0.04, 0.16]} radius={0.012} mat={M.matteBlack()} />
          {[-0.04, 0.04].map((z, i) => (
            <group key={i} position={[0, 0.085, z]} rotation={[0, Math.PI / 2, 0.1]}>
              <mesh scale={[0.075, 0.03, 0.05]} castShadow>
                <sphereGeometry args={[1, 24, 14]} />
                <meshPhysicalMaterial color={i ? '#111216' : '#eceef2'} roughness={0.38} clearcoat={0.4} />
              </mesh>
              <Glow p={[0, 0.024, -0.026]} s={[0.04, 0.003, 0.004]} k={2} color="#5cc8ff" />
            </group>
          ))}
        </group>
      </Pick>
    </group>
  )
}

/* ---------- PC gamer (chosen): tempered glass, visible components, ARGB fans ---------- */
function PCTower() {
  const fans = useRef([])
  useFrame((_, dt) => fans.current.forEach((f) => f && (f.rotation.z += dt * 5)))
  return (
    <group position={[0.2, TOP, -hz + 0.27]}>
      <RBox p={[0, 0.245, 0]} s={[0.22, 0.47, 0.44]} radius={0.012} mat={M.satinBlack()} />
      {/* interior visible through glass (faces the room, -x) */}
      <RBox p={[0.02, 0.25, 0]} s={[0.01, 0.4, 0.36]} radius={0.003} mat={{ color: '#0f1116', roughness: 0.6 }} />
      <RBox p={[-0.02, 0.18, 0.0]} s={[0.05, 0.05, 0.28]} radius={0.006} mat={M.darkMetal()} />
      <Glow p={[-0.046, 0.18, 0.0]} s={[0.002, 0.008, 0.24]} k={2} accent={0.45} />
      <mesh position={[-0.03, 0.33, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 0.04, 24]} />
        <meshStandardMaterial {...M.brushedSteel()} />
      </mesh>
      {[0.08, 0.1].map((z) => (
        <RBox key={z} p={[-0.01, 0.34, -0.06 - z * 0.3]} s={[0.02, 0.09, 0.008]} radius={0.002} mat={M.satinBlack()} />
      ))}
      <pointLight ref={lit(0.5, { accent: 0.45 })} position={[-0.04, 0.25, 0]} distance={0.6} decay={2} />
      {/* tempered glass */}
      <mesh position={[-0.112, 0.245, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.42, 0.45]} />
        <meshPhysicalMaterial color="#0d1630" roughness={0.04} metalness={0} transparent opacity={0.28} clearcoat={1} />
      </mesh>
      {/* front mesh + fans */}
      <RBox p={[0, 0.245, 0.222]} s={[0.2, 0.45, 0.006]} radius={0.003} mat={{ color: '#141519', roughness: 0.85 }} />
      {[0.37, 0.245, 0.12].map((y, i) => (
        <group key={i} position={[0, y, 0.228]}>
          <mesh>
            <torusGeometry args={[0.052, 0.006, 8, 40]} />
            <meshStandardMaterial ref={lit(3, { accent: i * 0.12 })} color="#000" emissive="#2f7bff" emissiveIntensity={0} toneMapped={false} />
          </mesh>
          <mesh ref={(m) => (fans.current[i] = m)}>
            <circleGeometry args={[0.045, 7]} />
            <meshStandardMaterial color="#16171c" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- Desk mat (recommended) ---------- */
function DeskMat() {
  return (
    <group position={[-0.6, TOP + 0.002, -hz + 0.4]}>
      <RBox p={[0, 0, 0]} s={[0.92, 0.004, 0.4]} radius={0.002} mat={M.linen('#1d1f24')} />
      <RBox p={[0, 0.0005, 0]} s={[0.925, 0.0035, 0.405]} radius={0.002} mat={{ color: '#2d3039', roughness: 0.7 }} shadow={false} />
    </group>
  )
}

/* ---------- Ergonomic chair (recommended) ---------- */
function Chair() {
  const cushion = useMemo(() => pillowGeometry(0.42, 0.1, 0.44, { seed: 4, puff: 0.9 }), [])
  const backShell = useMemo(() => pillowGeometry(0.5, 0.1, 0.86, { seed: 6, puff: 0.8 }), [])
  const backCushion = useMemo(() => pillowGeometry(0.4, 0.09, 0.74, { seed: 9, puff: 1 }), [])
  const leather = M.leather('#16171b')
  return (
    <group position={[0.4, 0, -0.55]} rotation={[0, -2.2, 0]}>
      {/* base */}
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <RBox p={[0.16, 0.075, 0]} s={[0.32, 0.035, 0.045]} radius={0.015} rot={[0, 0, 0.08]} mat={M.brushedSteel()} />
          <mesh position={[0.3, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.03, 20]} />
            <meshStandardMaterial color="#0c0c0e" roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.024, 0.03, 0.32, 20]} />
        <meshStandardMaterial {...M.darkMetal()} />
      </mesh>
      {/* seat */}
      <RBox p={[0, 0.44, 0]} s={[0.52, 0.06, 0.5]} radius={0.025} physical mat={leather} />
      <mesh geometry={cushion} position={[0, 0.5, 0]} castShadow>
        <meshPhysicalMaterial {...leather} />
      </mesh>
      {/* side bolsters */}
      {[-1, 1].map((s) => (
        <RBox key={s} p={[s * 0.23, 0.5, 0.02]} s={[0.07, 0.08, 0.46]} radius={0.034} physical mat={leather} />
      ))}
      {/* backrest */}
      <group position={[0, 0.98, 0.25]} rotation={[-0.14, 0, 0]}>
        {/* sculpted shell (back) + padded cushion (front) */}
        <mesh geometry={backShell} position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial {...M.linen('#17181d')} />
        </mesh>
        {/* rear details: leather piping frame, brushed spine and badge */}
        {[-1, 1].map((s) => (
          <RBox key={'pv' + s} p={[s * 0.236, 0, 0.03]} s={[0.022, 0.78, 0.07]} radius={0.01} physical mat={leather} />
        ))}
        <RBox p={[0, 0.405, 0.03]} s={[0.47, 0.022, 0.07]} radius={0.01} physical mat={leather} />
        <RBox p={[0, -0.35, 0.095]} s={[0.07, 0.34, 0.03]} radius={0.012} mat={M.darkMetal()} />
        <RBox p={[0, 0.27, 0.083]} s={[0.07, 0.016, 0.006]} radius={0.003} mat={M.brushedSteel()} />
        <mesh geometry={backCushion} position={[0, 0, -0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial {...leather} />
        </mesh>
        {[-1, 1].map((s) => (
          <RBox key={s} p={[s * 0.215, -0.08, -0.035]} s={[0.07, 0.62, 0.08]} radius={0.034} physical mat={leather} />
        ))}
        {/* navy accent panel + headrest */}
        <RBox p={[0, 0.02, -0.044]} s={[0.26, 0.6, 0.01]} radius={0.004} physical mat={M.velvet('#1a2b62', '#7f9be6')} />
        <RBox p={[0, 0.3, -0.07]} s={[0.24, 0.12, 0.07]} radius={0.03} physical mat={leather} />
      </group>
      {/* armrests */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <RBox p={[s * 0.28, 0.6, 0.02]} s={[0.035, 0.22, 0.05]} radius={0.012} mat={M.darkMetal()} />
          <RBox p={[s * 0.28, 0.72, 0.0]} s={[0.075, 0.03, 0.26]} radius={0.014} physical mat={leather} />
        </group>
      ))}
    </group>
  )
}

/* ---------- small desk styling ---------- */
function DeskDecor() {
  const cup = useMemo(() => lathe([[0, 0], [0.034, 0], [0.036, 0.09], [0.033, 0.09], [0.031, 0.004], [0, 0.004]]), [])
  return (
    <group>
      <mesh geometry={cup} position={[-0.05, TOP, -hz + 0.2]} castShadow>
        <meshPhysicalMaterial color="#e8e4dc" roughness={0.3} clearcoat={0.6} />
      </mesh>
            {/* small plant on the desk */}
      <Planter p={[-1.5, TOP, -hz + 0.18]} s={0.8} />
    </group>
  )
}

export default function Desk() {
  return (
    <group>
      <Pick id="escritorio-politorno"><CornerDesk /></Pick>
      <Pick id="monitor"><Monitor /></Pick>
      <Pick id="desk-mat"><DeskMat /></Pick>
      <Pick id="teclado"><Keyboard /></Pick>
      <Pick id="mouse"><Mouse /></Pick>
      <Pick id="soporte-auriculares"><HeadphoneStand /></Pick>
      <ConsoleCorner />
      <Pick id="pc-ryzen"><PCTower /></Pick>
      <Pick id="silla"><Chair /></Pick>
      <DeskDecor />
    </group>
  )
}
