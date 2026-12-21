import { useEffect, useState } from 'react'
import { VIEWS } from '../data/room'
import { scene } from '../lib/store'
import { MODES } from '../three/lit'
import { goTo } from './TopBar'

const ZONES = [
  ['gamer', 'Zona gamer'],
  ['setup', 'Setup'],
  ['rest', 'Descanso'],
  ['placard', 'Placard'],
  ['general', 'Vista general'],
]

const NOTES = {
  inside: 'Tocá cualquier mueble para ver su ficha.',
  gamer: 'Escritorio en L negro y avellana contra la pared navy, con listones negros y luz indirecta.',
  setup: 'Tu teclado, tu mouse y tu soporte de auriculares, con monitor de 27" en brazo y desk mat.',
  rest: 'La cama, reubicada: cabecera tapizada en terciopelo navy, mesita flotante y luz cálida.',
  placard: 'El placard queda exactamente donde está: solo se integra con puertas grafito y luz.',
  general: 'Vista de maqueta: girá para ver cómo se reparte el espacio.',
}

export default function RoomHUD({ view, onFocus, hotspots, onToggleHotspots }) {
  const [mode, setMode] = useState(scene.rgbMode)
  const [hint, setHint] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setHint(false), 5200)
    return () => clearTimeout(t)
  }, [])
  const pick = (m) => {
    scene.rgbMode = m
    setMode(m)
  }
  return (
    <div className="hud">
      <p className={`hud-hint ${hint ? 'show' : ''}`} aria-hidden={!hint}>
        Arrastrá para girar · pellizcá para acercar · tocá un mueble
      </p>
      <p className="hud-note" aria-live="polite">{NOTES[view] ?? NOTES.inside}</p>
      <div className="hud-row">
        <div className="seg seg-zones" role="group" aria-label="Explorar zonas">
          {ZONES.map(([k, l]) => (
            <button key={k} className={view === k ? 'on' : ''} onClick={() => onFocus(k)} title={VIEWS[k].label}>{l}</button>
          ))}
        </div>
        <div className="hud-tools">
          <div className="seg seg-light" role="group" aria-label="Iluminación">
            {Object.entries(MODES).map(([k, m]) => (
              <button key={k} className={mode === k ? 'on' : ''} onClick={() => pick(k)}>
                <i className={`dot dot-${k}`} aria-hidden />{m.label}
              </button>
            ))}
          </div>
          <button className={`icon-btn pts ${hotspots ? 'on' : ''}`} onClick={onToggleHotspots} aria-pressed={hotspots} title={hotspots ? 'Ocultar puntos' : 'Mostrar puntos'} aria-label={hotspots ? 'Ocultar puntos interactivos' : 'Mostrar puntos interactivos'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" strokeOpacity=".5" />
            </svg>
          </button>
        </div>
        <button className="cta-ghost hud-cta" onClick={() => goTo('#deseos')}>Ver mi lista de deseos</button>
      </div>
    </div>
  )
}
