import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { byId, CATEGORIES, RENDER, hasRender } from '../data/catalog'
import ProductArt from './ProductArt'

export const STATUS = {
  owned: { label: 'Ya lo tengo', cls: 'st-owned' },
  chosen: { label: 'Elegido', cls: 'st-chosen' },
  recommended: { label: 'Recomendado', cls: 'st-rec' },
  existing: { label: 'Ya está en la habitación', cls: 'st-owned' },
}

export function ProductImage({ p, eager }) {
  if (p.image) return <img src={p.image} alt={p.name} loading={eager ? 'eager' : 'lazy'} />
  if (hasRender(p)) return <img src={RENDER(p.id)} alt={`${p.name} en la habitación (render 3D)`} loading={eager ? 'eager' : 'lazy'} onError={(e) => (e.currentTarget.style.display = 'none')} />
  return <ProductArt icon={p.icon} />
}

export default function ProductSheet({ id, onClose, onShowInRoom }) {
  const root = useRef()
  const panel = useRef()
  const p = id ? byId[id] : null

  useEffect(() => {
    if (!p) return
    const mm = gsap.matchMedia()
    mm.add({ mobile: '(max-width: 760px)', reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      if (conditions.reduce) return
      gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
      gsap.fromTo(panel.current, conditions.mobile ? { yPercent: 100 } : { xPercent: 100 }, { yPercent: 0, xPercent: 0, duration: 0.55, ease: 'expo.out' })
      gsap.fromTo(panel.current.querySelectorAll('.ps-anim'), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.5, delay: 0.12, ease: 'power3.out' })
    })
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    panel.current?.querySelector('.ps-close')?.focus()
    return () => {
      mm.revert()
      window.removeEventListener('keydown', onKey)
    }
  }, [p, onClose])

  if (!p) return null
  const st = STATUS[p.status]
  const cat = CATEGORIES.find((c) => c.id === p.category)?.name
  return (
    <div className="ps-root" ref={root} role="dialog" aria-modal="true" aria-labelledby="ps-title">
      <button className="ps-backdrop" aria-label="Cerrar ficha" onClick={onClose} tabIndex={-1} />
      <aside className="ps-panel" ref={panel}>
        <span className="ps-grip" aria-hidden />
        <button className="ps-close" onClick={onClose} aria-label="Cerrar ficha">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="ps-media ps-anim">
          <ProductImage p={p} eager />
          {hasRender(p) && !p.image && <span className="ps-media-note">Render de la habitación</span>}
        </div>
        <div className="ps-body">
          <p className="ps-meta ps-anim">
            <span className={`status ${st.cls}`}>{st.label}</span>
            {cat && <span className="ps-cat">{cat}</span>}
          </p>
          <h3 id="ps-title" className="ps-name ps-anim">{p.name}</h3>
          {(p.brand || p.store) && (
            <dl className="ps-facts ps-anim">
              {p.brand && (<><dt>Marca</dt><dd>{p.brand}</dd></>)}
              {p.store && (<><dt>Tienda</dt><dd>{p.store}</dd></>)}
              {p.price && (<><dt>Precio</dt><dd>{p.price}</dd></>)}
            </dl>
          )}
          <p className="ps-desc ps-anim">{p.desc}</p>
          {p.features.length > 0 && (
            <>
              <h4 className="ps-sub ps-anim">{p.status === 'recommended' ? 'Qué buscar' : p.status === 'owned' ? 'Dónde va' : 'Características'}</h4>
              <ul className="ps-features ps-anim">
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </>
          )}
          <div className="ps-actions ps-anim">
            {p.url && (
              <a className="btn-product" href={p.url} target="_blank" rel="noopener noreferrer">
                Ver producto
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M7 17L17 7M9 7h8v8" /></svg>
              </a>
            )}
            {p.view && (
              <button className="btn-room" onClick={() => onShowInRoom(p)}>
                Ver en la habitación
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
