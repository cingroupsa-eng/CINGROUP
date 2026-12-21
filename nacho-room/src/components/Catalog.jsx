import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { CATEGORIES, PRODUCTS } from '../data/catalog'
import { ProductImage, STATUS } from './ProductSheet'

gsap.registerPlugin(Flip)

const glow = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Card({ p, onOpen, compact }) {
  const st = STATUS[p.status]
  return (
    <article className={`card ${compact ? 'card-compact' : ''} card-${p.status}`} onPointerMove={glow} data-flip-id={p.id}>
      <button className="card-hit" onClick={() => onOpen(p.id)} aria-label={`Abrir ficha: ${p.name}`} />
      <div className="card-media">
        <ProductImage p={p} />
        <span className={`status ${st.cls}`}>{st.label}</span>
      </div>
      <div className="card-body">
        {(p.brand || p.store) && <p className="card-cat">{[p.brand, p.store].filter(Boolean).join(' / ')}</p>}
        <h3 className="card-name">{p.name}</h3>
        {!compact && <p className="card-desc">{p.desc}</p>}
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

export default function Catalog({ onOpen }) {
  const [cat, setCat] = useState('all')
  const grid = useRef()
  const flipState = useRef()
  const owned = PRODUCTS.filter((p) => p.status === 'owned')
  const chosen = PRODUCTS.filter((p) => p.status === 'chosen')
  const rec = PRODUCTS.filter((p) => p.status === 'recommended')
  const list = cat === 'all' ? rec : rec.filter((p) => p.category === cat)

  const choose = (id) => {
    if (id === cat) return
    flipState.current = Flip.getState(grid.current.querySelectorAll('.card'))
    setCat(id)
  }
  useLayoutEffect(() => {
    if (!flipState.current) return
    Flip.from(flipState.current, {
      duration: 0.55,
      ease: 'power3.inOut',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.45, delay: 0.12 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.95, duration: 0.25 }),
    })
    flipState.current = null
  }, [cat])

  return (
    <section id="deseos" className="wishlist" aria-labelledby="deseos-title">
      <header className="section-head">
        <h2 id="deseos-title" className="section-title">Mi lista de deseos</h2>
        <p className="section-sub">Estas son las cosas que quiero para convertir mi habitación en el espacio de mis sueños. Tocá cualquiera para ver su ficha.</p>
      </header>

      <div className="block">
        <div className="block-head">
          <h3 className="block-title">Lo que ya tengo</h3>
          <p className="block-note">Ya forman parte del setup: no hace falta comprarlos.</p>
        </div>
        <div className="row-owned">
          {owned.map((p) => <Card key={p.id} p={p} onOpen={onOpen} compact />)}
        </div>
      </div>

      <div className="block">
        <div className="block-head">
          <h3 className="block-title">Los que ya elegí</h3>
          <p className="block-note">Con enlace a la tienda.</p>
        </div>
        <div className="row-chosen">
          {chosen.map((p) => <Card key={p.id} p={p} onOpen={onOpen} />)}
        </div>
      </div>

      <div className="block">
        <div className="block-head">
          <h3 className="block-title">Recomendados para completar la habitación</h3>
          <p className="block-note">Marcas y precios se agregan cuando estén verificados.</p>
        </div>
        <div className="cat-bar" role="tablist" aria-label="Categorías">
          <button role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'on' : ''} onClick={() => choose('all')}>
            Todo <small>{rec.length}</small>
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => choose(c.id)}>
              {c.name} <small>{rec.filter((p) => p.category === c.id).length}</small>
            </button>
          ))}
        </div>
        <div className="grid" ref={grid}>
          {list.map((p) => <Card key={p.id} p={p} onOpen={onOpen} />)}
        </div>
      </div>
    </section>
  )
}
