export default function Intro({ onEnter, soundOn, onToggleSound }) {
  return (
    <div className="intro" role="dialog" aria-label="Bienvenida">
      <div className="intro-scrim" />
      <div className="intro-copy">
        <p className="intro-sign">Bienvenidos a mi mundo</p>
        <h1 className="intro-title">
          <span>My dream</span>
          <span>gaming room</span>
        </h1>
        <p className="intro-sub">Un espacio, una pasión y una habitación por construir.</p>
        <button className="enter-btn" onClick={onEnter} autoFocus>
          <span className="enter-btn-glow" aria-hidden />
          <span className="enter-btn-label">Entrar a mi habitación</span>
        </button>
        <button className="sound-pill" onClick={onToggleSound} aria-pressed={soundOn}>
          <SoundIcon on={soundOn} /> {soundOn ? 'Sonido ambiental activado' : 'Sonido ambiental desactivado'}
        </button>
      </div>
    </div>
  )
}

export function SoundIcon({ on }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
      {on ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
    </svg>
  )
}
