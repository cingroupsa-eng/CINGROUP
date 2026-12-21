import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LAYOUT, ROOM } from '../../data/room'
import { M, tex } from '../materials'
import { drapeGeometry, pillowGeometry, lathe } from '../geo'
import { RBox, Glow, Pick, Wash } from '../parts'
import { lit } from '../lit'

const { bed } = LAYOUT
const W = bed.w
const L = bed.len
const CX = bed.x0 + W / 2
const CZ = bed.z1 - L / 2
const WALL = ROOM.d / 2 - CZ // local z of the front wall

function Pillow({ size, p, rot, mat, physical, seed }) {
  const geo = useMemo(() => pillowGeometry(...size, { seed }), [size, seed])
  return (
    <mesh geometry={geo} position={p} rotation={rot} castShadow receiveShadow>
      {physical ? <meshPhysicalMaterial {...mat} /> : <meshStandardMaterial {...mat} />}
    </mesh>
  )
}

function Cloth({ args, p, rot, mat }) {
  const geo = useMemo(() => drapeGeometry(args), [args])
  return (
    <mesh geometry={geo} position={p} rotation={rot} castShadow receiveShadow>
      <meshPhysicalMaterial side={THREE.DoubleSide} {...mat} />
    </mesh>
  )
}

/* Upholstered, channel-tufted wall headboard with walnut back panel. */
function Headboard() {
  const channels = 8
  const span = W + 0.08
  const cw = span / channels
  const panelX0 = -W / 2 - 0.05
  const panelX1 = W / 2 + 0.62
  const velvet = M.velvet('#15234d', '#7f9be6')
  return (
    <group>
      {/* walnut back panel, wall-mounted, runs past the bed to carry the nightstand */}
      <RBox p={[(panelX0 + panelX1) / 2, 0.98, WALL - 0.022]} s={[panelX1 - panelX0, 1.32, 0.034]} radius={0.008} mat={M.walnut()} />
      {/* velvet channels */}
      {Array.from({ length: channels }, (_, i) => (
        <RBox key={i} p={[-span / 2 + cw * (i + 0.5), 0.95, WALL - 0.075]} s={[cw - 0.006, 1.06, 0.075]} radius={0.034} physical mat={velvet} />
      ))}
      {/* black oak capping ledge */}
      <RBox p={[0, 1.505, WALL - 0.07]} s={[span + 0.04, 0.035, 0.11]} radius={0.01} mat={M.blackOak()} />
      {/* hidden LED behind the top of the panel + soft wash on the wall */}
      <Glow p={[(panelX0 + panelX1) / 2, 1.645, WALL - 0.006]} s={[panelX1 - panelX0 - 0.06, 0.008, 0.008]} k={3} accent={0.3} />
      {/* glow rising up the wall from the hidden LED */}
      <Wash p={[(panelX0 + panelX1) / 2, 1.645 + 0.35, WALL - 0.004]} s={[panelX1 - panelX0 + 0.1, 0.7]} rot={[0, Math.PI, 0]} k={0.55} accent={0.3} />
      <pointLight ref={lit(0.6, { accent: 0.3 })} position={[0.2, 1.75, WALL - 0.25]} distance={1.8} decay={2} />
    </group>
  )
}

/* Floating base on a recessed plinth, mattress, bedding. */
function Bedding() {
  const topBase = 0.33
  const mTop = topBase + 0.2
  const linenWhite = M.linen('#ece8e0')
  const duvetArgs = useMemo(() => ({ W: 1.22, L: 1.42, drop: 0.27, footDrop: 0.25, puff: 0.035, R: 0.06, seed: 2 }), [])
  const throwArgs = useMemo(() => ({ W: 1.24, L: 0.44, drop: 0.31, footDrop: 0.0, puff: 0.012, R: 0.05, seed: 5, folds: 0.6 }), [])
  const footEdge = -1.95 / 2 + 0.02
  return (
    <group>
      {/* recessed black plinth → floating look */}
      <RBox p={[0, 0.045, 0]} s={[W - 0.2, 0.09, L - 0.2]} radius={0.01} mat={M.satinBlack()} />
      {/* under-bed glow (subtle) */}
      <Glow p={[W / 2 - 0.1, 0.012, 0]} s={[0.006, 0.006, L - 0.24]} k={2.2} accent={0.1} />
      <Glow p={[0, 0.012, -L / 2 + 0.1]} s={[W - 0.24, 0.006, 0.006]} k={2.2} accent={0.1} />
      <pointLight ref={lit(0.35, { accent: 0.1 })} position={[0.2, 0.05, -L / 2 - 0.05]} distance={1} decay={2} />
      {/* upholstered base with piping */}
      <RBox p={[0, 0.21, 0]} s={[W, 0.24, L]} radius={0.04} mat={M.linen('#3a3d46')} />
      <RBox p={[0, 0.317, 0]} s={[W + 0.012, 0.014, L + 0.012]} radius={0.006} mat={M.linen('#24262c')} />
      {/* mattress */}
      <RBox p={[0, topBase + 0.1, 0.02]} s={[1.2, 0.2, 1.95]} radius={0.075} mat={linenWhite} />
      {/* duvet (navy, draped) */}
      <Cloth args={duvetArgs} p={[0, mTop + 0.004, footEdge + 0.71]} rot={[0, Math.PI, 0]} mat={{ ...M.linen('#1d2d5f'), sheen: 0.6, sheenColor: '#4f6fd0', sheenRoughness: 0.5 }} />
      {/* turned-down sheet + rolled duvet edge */}
      <RBox p={[0, mTop + 0.012, footEdge + 1.5]} s={[1.215, 0.018, 0.17]} radius={0.008} mat={linenWhite} />
      <mesh position={[0, mTop + 0.035, footEdge + 1.42]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <capsuleGeometry args={[0.034, 1.15, 6, 16]} />
        <meshPhysicalMaterial {...M.linen('#1d2d5f')} sheen={0.6} sheenColor="#4f6fd0" />
      </mesh>
      {/* knitted charcoal throw across the foot */}
      <Cloth args={throwArgs} p={[0, mTop + 0.04, footEdge + 0.34]} rot={[0, Math.PI + 0.03, 0]} mat={{ color: '#2a2c32', roughness: 1, bumpMap: tex.weave(), bumpScale: 1.6 }} />

      {/* pillows: euro shams (velvet) → sleeping (white) → accents */}
      {[-0.3, 0.3].map((x, i) => (
        <Pillow key={'e' + x} size={[0.58, 0.2, 0.58]} seed={i} p={[x, mTop + 0.27, WALL - 0.2]} rot={[-1.22, 0, x * 0.1]} physical mat={M.velvet('#18275a', '#8aa3ee')} />
      ))}
      {[-0.29, 0.29].map((x, i) => (
        <Pillow key={'s' + x} size={[0.56, 0.17, 0.4]} seed={3 + i} p={[x, mTop + 0.15, WALL - 0.37]} rot={[-0.95, 0, -x * 0.08]} mat={linenWhite} />
      ))}
      <Pillow size={[0.4, 0.16, 0.4]} seed={7} p={[-0.17, mTop + 0.14, WALL - 0.52]} rot={[-1.05, 0.18, 0.06]} physical mat={M.velvet('#2b4fb3', '#9db6ff')} />
      <Pillow size={[0.46, 0.13, 0.24]} seed={8} p={[0.2, mTop + 0.1, WALL - 0.53]} rot={[-1.12, -0.12, 0]} mat={M.linen('#2c2f36')} />
    </group>
  )
}

/* Floating walnut nightstand with drawer, lamp, books and a plant. */
function Nightstand() {
  const x = W / 2 + 0.33
  const z = WALL - 0.21
  const y = 0.56
  const lampBase = useMemo(() => lathe([[0, 0], [0.055, 0], [0.06, 0.02], [0.045, 0.09], [0.022, 0.2], [0.012, 0.26], [0, 0.26]]), [])
  const vase = useMemo(() => lathe([[0, 0], [0.04, 0], [0.05, 0.05], [0.035, 0.12], [0.02, 0.15], [0.024, 0.17], [0, 0.17]]), [])
  return (
    <group position={[x, y, z]}>
      <RBox p={[0, 0, 0]} s={[0.5, 0.2, 0.36]} radius={0.012} mat={M.walnut()} />
      {/* drawer front + brushed pull */}
      <RBox p={[0, -0.005, -0.181]} s={[0.46, 0.15, 0.014]} radius={0.005} mat={M.satinBlack()} />
      <RBox p={[0, 0.045, -0.19]} s={[0.2, 0.012, 0.012]} radius={0.004} mat={M.brushedSteel()} />
      {/* warm LED underneath */}
      <Glow p={[0, -0.102, -0.02]} s={[0.42, 0.004, 0.25]} k={0.9} color="#ffcf9a" warm />
      <pointLight ref={lit(0.25, { warm: true })} color="#ffcf9a" position={[0, -0.16, -0.05]} distance={0.8} decay={2} />

      {/* lamp */}
      <group position={[0.13, 0.1, 0.03]}>
        <mesh geometry={lampBase} castShadow>
          <meshPhysicalMaterial color="#141416" roughness={0.25} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.11, 0.15, 40, 1, true]} />
          <meshStandardMaterial ref={lit(0.9, { warm: true })} {...M.linen('#efe6d6')} side={THREE.DoubleSide} emissive="#ffc98f" emissiveIntensity={0} />
        </mesh>
        <pointLight ref={lit(0.9, { warm: true })} color="#ffc48a" position={[0, 0.28, 0]} distance={2.2} decay={1.8} />
      </group>
      {/* books */}
      <RBox p={[-0.12, 0.113, -0.02]} s={[0.2, 0.026, 0.15]} radius={0.004} mat={{ color: '#d9d3c7', roughness: 0.8 }} />
      <RBox p={[-0.115, 0.138, -0.025]} s={[0.17, 0.024, 0.13]} radius={0.004} rot={[0, 0.12, 0]} mat={{ color: '#1b2a57', roughness: 0.7 }} />
      {/* ceramic vase + stems */}
      <group position={[-0.13, 0.15, 0.08]}>
        <mesh geometry={vase} castShadow>
          <meshPhysicalMaterial color="#e9e4da" roughness={0.35} clearcoat={0.5} />
        </mesh>
        {[[-0.1, 0.05], [0.12, -0.08], [0.02, 0.14]].map(([rz, rx], i) => (
          <mesh key={i} position={[0, 0.27, 0]} rotation={[rx, 0, rz]}>
            <cylinderGeometry args={[0.0025, 0.003, 0.26, 5]} />
            <meshStandardMaterial color="#6a5a44" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function Bed() {
  return (
    <group position={[CX, 0, CZ]}>
      <Pick id="cabecera">
        <Headboard />
      </Pick>
      <Pick id="ropa-cama">
        <Bedding />
      </Pick>
      <Pick id="mesita">
        <Nightstand />
      </Pick>
    </group>
  )
}
