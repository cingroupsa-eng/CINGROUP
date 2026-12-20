import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { CATEGORIES, CHOSEN, WISHES } from '../data/products'
import ProductArt from './ProductArt'

gsap.registerPlugin(Flip)

const catName = (id) => CATEGORIES.find((c) => c.id === id)?.name ?? 'Elegido por Nacho'

/** Pointer-following light on cards (CSS vars only — no re-render). */
const glow = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Card({ p, chosen }) {
  return (
    <article className={`card ${chosen ? 'card-chosen' : ''}`} onPointerMove={glow} data-flip-id={p.id}>
      <div className="card-media">
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <ProductArt icon={p.icon} />}
        {p.url && <span className="card-flag">{chosen ? p.store : 'Ya lo elegí'}</span>}
      </div>
      <div className="card-body">
        <p className="card-cat">{catName(p.category)}</p>
        <h3 className="card-name">{p.name}</h3>
        <p className="card-desc">{p.desc}</p>
        {p.url && (
          <a className="btn-product" href={p.url} target="_blank" rel="noopener noreferrer">
            Ver producto
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M7 17L17 7M9 7h8v8" /></svg>
          </a>
        )}
      </div>
    </article>
  )
}

export default function Wishlist() {
  const [cat, setCat] = useState('all')
  const grid = useRef()
  const flipState = useRef()

  const choose = (id) => {
    if (id === cat) return
    flipState.current = Flip.getState(grid.current.querySelectorAll('.card'))
    setCat(id)
  }

  useLayoutEffect(() => {
    if (!flipState.current) return
    Flip.from(flipState.current, {
      duration: 0.6,
      ease: 'power3.inOut',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.15 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.3 }),
    })
    flipState.current = null
  }, [cat])

  const list = cat === 'all' ? WISHES : WISHES.filter((w) => w.category === cat)
  const current = CATEGORIES.find((c) => c.id === cat)

  return (
    <section id="deseos" className="wishlist" aria-labelledby="deseos-title">
      <header className="section-head">
        <h2 id="deseos-title" className="section-title">Mi lista de deseos</h2>
        <p className="section-sub">Estas son las cosas que quiero para convertir mi habitación en el espacio de mis sueños.</p>
      </header>

      <div className="chosen">
        <h3 className="chosen-title">Los que ya elegí</h3>
        <div className="chosen-row">
          {CHOSEN.map((p) => (
            <Card key={p.id} p={p} chosen />
          ))}
        </div>
      </div>

      <div className="cat-bar" role="tablist" aria-label="Categorías">
        <button role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'on' : ''} onClick={() => choose('all')}>
          Todo <small>{WISHES.length}</small>
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => choose(c.id)}>
            {c.name} <small>{WISHES.filter((w) => w.category === c.id).length}</small>
          </button>
        ))}
      </div>
      <p className="cat-blurb" aria-live="polite">{current ? current.blurb : 'Todo lo que imagino para la habitación, en cinco categorías.'}</p>

      <div className="grid" ref={grid}>
        {list.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
    </section>
  )
}
