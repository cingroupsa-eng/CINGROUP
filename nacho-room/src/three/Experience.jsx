import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Html, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import gsap from 'gsap'
import Room from './Room'
import { ENTRY, VIEWS, LAYOUT, ROOM } from '../data/room'

/**
 * `rig` is the bridge between DOM-side GSAP timelines and the R3F camera.
 * Experience fills it in once the canvas is ready.
 */
export const rig = { camera: null, controls: null, ready: false }

export function flyTo(key, duration = 1.8) {
  const v = VIEWS[key]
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
  useEffect(() => {
    rig.camera = camera
    rig.controls = controlsRef.current
    rig.ready = true
    camera.position.set(...ENTRY.start.pos)
    controlsRef.current.target.set(...ENTRY.start.target)
    controlsRef.current.update()
  }, [camera, controlsRef])
  return null
}

const HOTSPOTS = [
  { key: 'setup', label: 'Setup', pos: [-0.68, 1.38, -1.72] },
  { key: 'gamer', label: 'Escritorio', pos: [0.2, 1.3, -1.5] },
  { key: 'rest', label: 'Cama', pos: [-1.22, 0.85, 0.9] },
  { key: 'placard', label: 'Placard (fijo)', pos: [ROOM.w / 2 - 0.6, 1.9, (LAYOUT.placard.z0 + LAYOUT.placard.z1) / 2] },
]

function Hotspots({ onFocus }) {
  return HOTSPOTS.map((h) => (
    <Html key={h.key} position={h.pos} center zIndexRange={[20, 0]}>
      <button className="hotspot" onClick={() => onFocus(h.key)} aria-label={`Acercarse: ${h.label}`}>
        <span className="hotspot-dot" />
        <span className="hotspot-label">{h.label}</span>
      </button>
    </Html>
  ))
}

export default function Experience({ phase, active, onFocus }) {
  const controlsRef = useRef()
  const [fx, setFx] = useState(true)
  const explore = phase === 'explore'
  return (
    <Canvas
      className="room-canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 52, near: 0.05, far: 60, position: ENTRY.start.pos }}
    >
      <color attach="background" args={['#04060d']} />
      <fog attach="fog" args={['#04060d', 9, 22]} />
      <PerformanceMonitor onDecline={() => setFx(false)} />
      <AdaptiveDpr pixelated={false} />
      <Suspense fallback={null}>
        <Room />
        {explore && <Hotspots onFocus={onFocus} />}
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
        <EffectComposer multisampling={0} disableNormalPass>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
          <Vignette eskil={false} offset={0.25} darkness={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
