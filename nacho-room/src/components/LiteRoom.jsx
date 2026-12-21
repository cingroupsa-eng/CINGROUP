// Shown when the device cannot run WebGL: the same room as pre-rendered images.
const BASE = import.meta.env.BASE_URL + 'gallery/'
const SHOTS = [
  ['overview.webp', 'Toda la habitación'],
  ['setup-rgb.webp', 'Zona gamer'],
  ['rest-calm.webp', 'Zona de descanso'],
  ['desk-blue.webp', 'El setup de cerca'],
]

export default function LiteRoom({ onEnter }) {
  return (
    <div className="lite">
      <div className="lite-hero">
        <img src={BASE + SHOTS[0][0]} alt="La habitación completa (render)" />
      </div>
      <div className="lite-copy">
        <h1 className="intro-title"><span>My dream</span><span>gaming room</span></h1>
        <p className="intro-sub">Este dispositivo no puede mostrar la habitación en 3D. Acá está en imágenes.</p>
        <button className="enter-btn" onClick={onEnter}><span className="enter-btn-label">Ver mi lista de deseos</span></button>
      </div>
      <div className="lite-strip">
        {SHOTS.slice(1).map(([f, t]) => (
          <figure key={f}><img src={BASE + f} alt={t} loading="lazy" /><figcaption>{t}</figcaption></figure>
        ))}
      </div>
    </div>
  )
}
