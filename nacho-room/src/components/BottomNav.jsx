import { useEffect, useState } from 'react'
import { goTo } from './TopBar'

const I = {
  room: <path d="M3 10.5L12 4l9 6.5V20H3zM9 20v-6h6v6" />,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  img: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 16l5-5 4 4 3-3 6 6" /></>,
  end: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
}
const ITEMS = [
  ['#habitacion', 'Habitación', 'room'],
  ['#deseos', 'Deseos', 'list'],
  ['#inspiracion', 'Galería', 'img'],
  ['#final', 'Final', 'end'],
]

export default function BottomNav({ visible }) {
  const [active, setActive] = useState('#habitacion')
  useEffect(() => {
    if (!visible) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ITEMS.forEach(([h]) => {
      const el = document.querySelector(h)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [visible])
  return (
    <nav className={`bottomnav ${visible ? 'is-visible' : ''}`} aria-label="Secciones">
      {ITEMS.map(([h, label, icon]) => (
        <a key={h} href={h} className={active === h ? 'on' : ''} aria-current={active === h ? 'true' : undefined} onClick={(e) => { e.preventDefault(); goTo(h) }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{I[icon]}</svg>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
