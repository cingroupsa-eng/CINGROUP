import gsap from 'gsap'
import { SoundIcon } from './Intro'

const LINKS = [
  ['#habitacion', 'Habitación'],
  ['#deseos', 'Lista de deseos'],
  ['#inspiracion', 'Inspiración'],
  ['#final', 'Final'],
]

export const goTo = (hash) => gsap.to(window, { scrollTo: { y: hash, autoKill: true }, duration: 1.2, ease: 'power3.inOut' })

export default function TopBar({ visible, soundOn, onToggleSound, onHome }) {
  return (
    <header className={`topbar ${visible ? 'is-visible' : ''}`}>
      <button className="brand" onClick={onHome} title="Volver al inicio y ver la entrada otra vez">
        <span className="brand-mark" aria-hidden>N</span>
        <span className="brand-name">Nacho</span>
      </button>
      <nav aria-label="Secciones">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={(e) => { e.preventDefault(); goTo(href) }}>{label}</a>
        ))}
      </nav>
      <button className="icon-btn" onClick={onToggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Silenciar sonido ambiental' : 'Activar sonido ambiental'}>
        <SoundIcon on={soundOn} />
      </button>
    </header>
  )
}
