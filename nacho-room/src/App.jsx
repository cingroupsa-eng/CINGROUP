import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Experience, { rig, flyTo, flyToView } from './three/Experience'
import Intro from './components/Intro'
import RoomHUD from './components/RoomHUD'
import TopBar from './components/TopBar'
import Catalog from './components/Catalog'
import ProductSheet from './components/ProductSheet'
import BottomNav from './components/BottomNav'
import LiteRoom from './components/LiteRoom'
import { goTo } from './components/TopBar'
import Gallery from './components/Gallery'
import Finale from './components/Finale'
import { scene, ui } from './lib/store'
import { sound } from './lib/audio'
import { ENTRY } from './data/room'
import { PRODUCTS } from './data/catalog'

gsap.registerPlugin(useGSAP, ScrollToPlugin)
// Real-time timelines: on a slow GPU the entrance keeps its length (fewer frames) instead of stretching out.
gsap.ticker.lagSmoothing(0)

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function canWebGL() {
  if (new URLSearchParams(location.search).has('lite')) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const root = useRef()
  const roomRef = useRef()
  const [phase, setPhase] = useState('intro') // intro | entering | explore
  const [roomInView, setRoomInView] = useState(true)
  const [soundOn, setSoundOn] = useState(true)
  const [view, setView] = useState('inside')
  const [selected, setSelected] = useState(null)
  const [hotspots, setHotspots] = useState(true)
  const [webgl] = useState(canWebGL)

  // Tapping furniture in 3D opens its sheet.
  // Keep ScrollTrigger positions right when the page height changes (catalog filter, images loading).
  const mainRef = useRef()
  useEffect(() => {
    if (!mainRef.current) return
    let t
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 150) })
    ro.observe(mainRef.current)
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [phase])

  useEffect(() => {
    ui.select = setSelected
    return () => (ui.select = null)
  }, [])

  // No WebGL → skip the 3D entrance and show the image version.
  useEffect(() => {
    if (!webgl) setPhase('explore')
  }, [webgl])

  // Pause the WebGL loop while the room section is off-screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRoomInView(e.isIntersecting), { threshold: 0.02 })
    io.observe(roomRef.current)
    return () => io.disconnect()
  }, [])

  // `?entrar` skips the entrance (handy for sharing straight to the room); also exposes a hook for scripts/capture-gallery.cjs.
  useEffect(() => {
    window.__nacho = { scene, rig, flyTo, products: PRODUCTS }
    if (!new URLSearchParams(location.search).has('entrar')) return
    let raf
    const skip = () => {
      if (!rig.ready) return (raf = requestAnimationFrame(skip))
      Object.assign(scene, { lights: 1, door: 0.1, corridor: 0, build: 1 })
      gsap.set('.intro', { autoAlpha: 0 })
      setPhase('explore')
      flyTo('gamer', 0.01)
    }
    skip()
    return () => cancelAnimationFrame(raf)
  }, [])

  // Lock page scroll until the visitor is inside the room.
  useEffect(() => {
    document.documentElement.classList.toggle('locked', phase !== 'explore')
  }, [phase])

  const { contextSafe } = useGSAP({ scope: root })

  const enter = contextSafe(() => {
    if (phase !== 'intro' || !rig.ready) return
    setPhase('entering')
    sound.start()
    const { camera, controls } = rig
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onUpdate: () => controls.update(),
      onComplete: () => {
        scene.corridor = 0
        setPhase('explore')
      },
    })
    if (reduced()) tl.timeScale(2.5)

    tl.to('.intro', { autoAlpha: 0, duration: 0.9, ease: 'power2.out' }, 0)
      .to('.intro-copy > *', { y: -24, stagger: 0.06, duration: 0.8, ease: 'power2.in' }, 0)
      // 1. walk down the corridor (with a gentle head-bob)
      .to(camera.position, { x: ENTRY.atDoor.pos[0], z: ENTRY.atDoor.pos[2], duration: 3.4 }, 0.2)
      .to(camera.position, { keyframes: { y: [1.62, 1.565, 1.625, 1.57, 1.6] }, duration: 3.4, ease: 'none' }, 0.2)
      .to(controls.target, { x: ENTRY.atDoor.target[0], y: ENTRY.atDoor.target[1], z: ENTRY.atDoor.target[2], duration: 3.4 }, 0.2)
      // 2. the door opens and light spills out
      .call(() => sound.door(), null, 3.4)
      .to(scene, { door: 1, duration: 2.0, ease: 'power3.inOut' }, 3.4)
      .to(scene, { lights: 0.12, duration: 1.2 }, 3.6)
      // 3. step inside slowly
      .to(camera.position, { x: ENTRY.inside.pos[0], y: ENTRY.inside.pos[1], z: ENTRY.inside.pos[2], duration: 2.8 }, 4.4)
      .to(controls.target, { x: ENTRY.inside.target[0], y: ENTRY.inside.target[1], z: ENTRY.inside.target[2], duration: 2.8 }, 4.4)
      // 4. lights flicker on and reveal the room
      .call(() => sound.power(), null, 6.3)
      .to(scene, { keyframes: { lights: [0.12, 0.7, 0.25, 0.9, 0.55, 1] }, duration: 1.4, ease: 'none' }, 6.3)
      // furniture settles into place, piece by piece
      .to(scene, { build: 1, duration: 2.6, ease: 'power1.inOut' }, 5.6)
      // the door swings almost shut behind us
      .to(scene, { door: 0.1, duration: 2.4, ease: 'power2.inOut' }, 8.2)
      // 5. title
      .fromTo('.title-reveal', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 7.4)
      .fromTo('.title-reveal .tr-line', { y: 40, autoAlpha: 0, filter: 'blur(10px)' }, { y: 0, autoAlpha: 1, filter: 'blur(0px)', stagger: 0.18, duration: 1.1, ease: 'expo.out' }, 7.5)
      .fromTo('.title-reveal .tr-name span', { yPercent: 110 }, { yPercent: 0, stagger: 0.07, duration: 1.0, ease: 'expo.out' }, 7.7)
      .to('.title-reveal', { autoAlpha: 0, y: -30, duration: 0.9, ease: 'power2.in' }, 10.6)
  })

  const replay = contextSafe(() => {
    gsap.to(window, { scrollTo: 0, duration: 0.8, ease: 'power2.inOut' })
    const { camera, controls } = rig
    gsap.killTweensOf([camera.position, controls.target, scene])
    Object.assign(scene, { lights: 0, door: 0, corridor: 1, build: 0 })
    camera.position.set(...ENTRY.start.pos)
    controls.target.set(...ENTRY.start.target)
    controls.update()
    setView('inside')
    setPhase('intro')
    gsap.fromTo('.intro', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 })
    gsap.fromTo('.intro-copy > *', { y: 24 }, { y: 0, stagger: 0.08, duration: 1, ease: 'expo.out' })
  })

  const focus = (key) => {
    setView(key)
    flyTo(key)
  }

  const closeSheet = () => setSelected(null)
  const showInRoom = (p) => {
    setSelected(null)
    if (!webgl) return
    const go = () => {
      setView(null)
      flyToView(p.view, 1.6)
    }
    if (window.scrollY > 40) gsap.to(window, { scrollTo: 0, duration: 0.9, ease: 'power3.inOut', onComplete: go })
    else go()
  }

  const toggleSound = () => {
    sound.setEnabled(!soundOn)
    setSoundOn(!soundOn)
  }

  return (
    <div ref={root} className={`app phase-${phase}`}>
      <TopBar visible={phase === 'explore'} soundOn={soundOn} onToggleSound={toggleSound} onHome={replay} />

      <section id="habitacion" ref={roomRef} className="room-section" aria-label="Habitación en 3D">
        {webgl ? (
          <>
            <Experience phase={phase} active={roomInView} onSelect={setSelected} hotspots={hotspots} />
            <Intro onEnter={enter} soundOn={soundOn} onToggleSound={toggleSound} />
          </>
        ) : (
          <LiteRoom onEnter={() => goTo('#deseos')} />
        )}
        <div className="title-reveal" aria-hidden={phase !== 'entering'}>
          <p className="tr-line tr-kicker">My Dream Gaming Room</p>
          <h2 className="tr-name" aria-label="Nacho">
            {'NACHO'.split('').map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </h2>
        </div>
        {phase === 'explore' && webgl && <RoomHUD view={view} onFocus={focus} hotspots={hotspots} onToggleHotspots={() => setHotspots((h) => !h)} />}
      </section>

      {phase === 'explore' && (
        <main ref={mainRef}>
          <Catalog onOpen={setSelected} />
          <Gallery />
          <Finale onRestart={replay} />
        </main>
      )}
      <BottomNav visible={phase === 'explore'} />
      <ProductSheet id={selected} onClose={closeSheet} onShowInRoom={showInRoom} />
    </div>
  )
}
