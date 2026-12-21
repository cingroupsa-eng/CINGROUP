import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Html, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, N8AO } from '@react-three/postprocessing'
import * as THREE from 'three'
import { scene } from '../lib/store'
import gsap from 'gsap'
import Room from './Room'
import { ENTRY, VIEWS, LAYOUT, ROOM } from '../data/room'

/**
 * `rig` is the bridge between DOM-side GSAP timelines and the R3F camera.
 * Experience fills it in once the canvas is ready.
 */
export const rig = { camera: null, controls: null, ready: false }

export function flyTo(key, duration = 1.8) {
  return flyToView(VIEWS[key], duration)
}

export function flyToView(v, duration = 1.8) {
  const { camera, controls } = rig
  if (!v || !camera || !controls) return
  gsap.killTweensOf([camera.position, controls.target])
  const tl = gsap.timeline({ defaults: { duration, ease: 'power3.inOut' }, onUpdate: () => controls.update() })
  tl.to(camera.position, { x: v.pos[0], y: v.pos[1], z: v.pos[2] }, 0)
  tl.to(controls.target, { x: v.target[0], y: v.target[1], z: v.target[2] }, 0)
  return tl
}

/** Wider lens on portrait screens so phones still see the whole setup. */
function ResponsiveFov() {
  const camera = useThree((s) => s.camera)
  const aspect = useThree((s) => s.size.width / s.size.height)
  useEffect(() => {
    camera.fov = aspect < 0.8 ? 72 : aspect < 1.2 ? 62 : 52
    camera.updateProjectionMatrix()
  }, [aspect, camera])
  return null
}

function RigBinder({ controlsRef }) {
  const camera = useThree((s) => s.camera)
  const sceneObj = useThree((s) => s.scene)
  useEffect(() => {
    rig.scene = sceneObj
    rig.camera = camera
    rig.controls = controlsRef.current
    rig.ready = true
    camera.position.set(...ENTRY.start.pos)
    controlsRef.current.target.set(...ENTRY.start.target)
    controlsRef.current.update()
  }, [camera, controlsRef])
  return null
}

// Discreet hotspots: each opens the product sheet of what it marks.
const HOTSPOTS = [
  { id: 'monitor', label: 'Monitor', pos: [-0.66, 1.32, -1.6] },
  { id: 'pc-ryzen', label: 'PC gamer', pos: [0.2, 1.33, -1.63] },
  { id: 'soporte-ps', label: 'PlayStation', pos: [-1.49, 1.27, -1.38] },
  { id: 'silla', label: 'Silla', pos: [0.45, 1.4, -0.65] },
  { id: 'escritorio-politorno', label: 'Escritorio', pos: [0.1, 0.8, -1.25] },
  { id: 'ropa-cama', label: 'Cama', pos: [-1.06, 0.8, 0.55] },
  { id: 'cabecera', label: 'Cabecera', pos: [-1.06, 1.62, 1.76] },
  { id: 'mesita', label: 'Mesita', pos: [-0.1, 0.72, 1.66] },
  { id: 'placard', label: 'Placard', pos: [ROOM.w / 2 - 0.62, 1.9, (LAYOUT.placard.z0 + LAYOUT.placard.z1) / 2] },
  { id: 'cortinas', label: 'Cortinas', pos: [1.62, 1.95, 0.85] },
  { id: 'estantes', label: 'Estantes', pos: [-1.62, 2.0, -1.42] },
  { id: 'lampara-techo', label: 'Lámpara', pos: [0.1, 2.3, 0.15] },
]

function Hotspots({ onSelect }) {
  return HOTSPOTS.map((h) => (
    <Html key={h.id} position={h.pos} center zIndexRange={[20, 0]}>
      <button className="hotspot" onClick={() => onSelect(h.id)} aria-label={`Ver ficha: ${h.label}`}>
        <span className="hotspot-dot" />
        <span className="hotspot-label">{h.label}</span>
      </button>
    </Html>
  ))
}

export default function Experience({ phase, active, onSelect, hotspots }) {
  const controlsRef = useRef()
  const [fx, setFx] = useState(() => !new URLSearchParams(location.search).has('nofx'))
  const explore = phase === 'explore'
  return (
    <Canvas
      className="room-canvas"
      frameloop={active ? 'always' : 'never'}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={scene.quality === 'high' ? [1, 1.75] : [1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
      camera={{ fov: 52, near: 0.05, far: 60, position: ENTRY.start.pos }}
    >
      <color attach="background" args={['#04060d']} />
      <fog attach="fog" args={['#04060d', 9, 22]} />
      <PerformanceMonitor onDecline={() => setFx(false)} />
      <Suspense fallback={null}>
        <Room />
        {explore && hotspots && <Hotspots onSelect={onSelect} />}
      </Suspense>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={explore}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={0.35}
        maxDistance={8}
        maxPolarAngle={Math.PI * 0.62}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
      />
      <RigBinder controlsRef={controlsRef} />
      <ResponsiveFov />
      {fx && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          {scene.quality === 'high' && <N8AO aoRadius={0.35} distanceFalloff={0.6} intensity={2.2} quality="medium" halfRes color="#05060a" />}
          <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.9} luminanceSmoothing={0.25} />
          <Vignette eskil={false} offset={0.25} darkness={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
