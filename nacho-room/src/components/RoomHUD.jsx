import { useState } from 'react'
import { VIEWS } from '../data/room'
import { scene } from '../lib/store'
import { goTo } from './TopBar'

const ZONES = ['gamer', 'setup', 'rest', 'placard', 'general']
const MODES = [
  ['rgb', 'RGB'],
  ['blue', 'Azul'],
  ['calm', 'Noche'],
]

const NOTES = {
  inside: 'Arrastrá para mirar alrededor, usá la rueda o pellizcá para acercarte. Tocá los puntos para ver cada mueble.',
  gamer: 'Escritorio negro de esquina contra la pared azul navy, con paneles de listones y LED azul detrás.',
  setup: 'Monitor de 27" en brazo articulado, teclado y mouse RGB, auriculares en su soporte y PC con fans ARGB.',
  rest: 'La cama cambia de lugar: contra la pared izquierda, con ropa de cama azul y negra y luz suave.',
  placard: 'El placard queda exactamente donde está. Se integra con puertas grafito y una línea de luz azul.',
  general: 'Vista de maqueta: toda la habitación desde arriba. Girá para ver cómo se reparte el espacio.',
}

export default function RoomHUD({ view, onFocus }) {
  const [mode, setMode] = useState(scene.rgbMode)
  const pick = (m) => {
    scene.rgbMode = m
    setMode(m)
  }
  return (
    <div className="hud">
      <p className="hud-note" aria-live="polite">{NOTES[view]}</p>
      <div className="hud-row">
        <div className="seg" role="group" aria-label="Explorar zonas">
          {ZONES.map((k) => (
            <button key={k} className={view === k ? 'on' : ''} onClick={() => onFocus(k)}>{VIEWS[k].label}</button>
          ))}
        </div>
        <div className="seg seg-light" role="group" aria-label="Modo de iluminación">
          {MODES.map(([k, l]) => (
            <button key={k} className={mode === k ? 'on' : ''} onClick={() => pick(k)}>
              <i className={`dot dot-${k}`} aria-hidden />{l}
            </button>
          ))}
        </div>
        <button className="cta-ghost" onClick={() => goTo('#deseos')}>Ver mi lista de deseos</button>
      </div>
    </div>
  )
}
