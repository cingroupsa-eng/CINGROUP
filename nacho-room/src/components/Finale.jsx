import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

export default function Finale({ onRestart }) {
  const root = useRef()
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 55%', once: true } })
        tl.from('.fin-line', { autoAlpha: 0, y: 30, filter: 'blur(8px)', stagger: 0.35, duration: 1.2, ease: 'expo.out' })
          .from('.fin-sign', { autoAlpha: 0, duration: 1.2 }, '-=0.4')
          .from('.fin-name span', { autoAlpha: 0, yPercent: 60, scale: 0.8, stagger: 0.12, duration: 1, ease: 'expo.out' }, '-=0.6')
          .fromTo('.fin-name', { '--lit': 0 }, { '--lit': 1, duration: 1.6, ease: 'power2.inOut' }, '-=0.6')
          .from('.fin-beam', { scaleX: 0, autoAlpha: 0, duration: 1.4, ease: 'expo.inOut' }, '<')
          .from('.fin-actions', { autoAlpha: 0, y: 16, duration: 0.8 }, '-=0.6')
      })
    },
    { scope: root },
  )
  return (
    <section id="final" ref={root} className="finale" aria-labelledby="fin-title">
      <div className="fin-glow" aria-hidden />
      <h2 id="fin-title" className="fin-line fin-title">Este es el espacio que sueño construir.</h2>
      <p className="fin-line fin-text">Cada detalle forma parte de una idea: tener mi propio lugar para jugar, crear y disfrutar.</p>
      <p className="fin-sign">Con cariño, Nacho.</p>
      <div className="fin-name-wrap" aria-hidden>
        <p className="fin-name">
          {'NACHO'.split('').map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </p>
        <span className="fin-beam" />
      </div>
      <div className="fin-actions">
        <button className="cta-ghost" onClick={onRestart}>Volver al inicio</button>
      </div>
    </section>
  )
}
