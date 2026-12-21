import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useRef } from 'react'
import { scene } from '../lib/store'
import { updateLit } from './lit'
import { Reveal } from './parts'
import { Architecture, Furnishings } from './furniture/Interior'
import Bed from './furniture/Bed'
import Desk from './furniture/Desk'
import { Corridor, Door } from './Entrance'

/** Soft studio-like reflections (no HDRI download): a few light panels baked into an env map. */
function Reflections() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={2.2} color="#fff1e0" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#3a6bff" position={[0, 2, -6]} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={0.8} color="#ffe2bf" position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[-5, 3, 4]} scale={2} />
    </Environment>
  )
}

export default function Room() {
  const hemi = useRef()
  useFrame((state) => {
    updateLit(state.clock.elapsedTime)
    const k = scene.lights
    const night = scene.rgbMode === 'noche' ? 0.45 : 1
    if (hemi.current) hemi.current.intensity = 0.04 + 0.6 * k * night
    state.scene.environmentIntensity = 0.04 + 0.32 * k * night
  })
  return (
    <group>
      <Reflections />
      <hemisphereLight ref={hemi} args={['#e9efff', '#2a1d14', 0.04]} />
      <Architecture />
      <Reveal order={0}><Furnishings /></Reveal>
      <Reveal order={1}><Bed /></Reveal>
      <Reveal order={2}><Desk /></Reveal>
      <Door />
      <Corridor />
    </group>
  )
}
