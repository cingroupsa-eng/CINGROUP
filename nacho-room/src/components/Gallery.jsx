const BASE = import.meta.env.BASE_URL + 'gallery/'

// Renders captured from the 3D room itself (see scripts/capture-gallery.cjs).
const SHOTS = [
  { file: 'setup-rgb.webp', title: 'El setup de noche', text: 'Pared navy, listones negros y LED azul detrás de la pantalla.' },
  { file: 'overview.webp', title: 'Toda la habitación', text: 'Zona gamer al fondo, descanso a la izquierda y el placard en su lugar.' },
  { file: 'rest-calm.webp', title: 'Modo noche', text: 'Luz suave y violeta para descansar.' },
  { file: 'desk-blue.webp', title: 'Todo en azul', text: 'Un solo color en todas las luces para una escena más tranquila.' },
  { file: 'console.webp', title: 'El rincón de la consola', text: 'PS5 vertical, controles en su soporte y estantes con luz.' },
  { file: 'door.webp', title: 'La entrada', text: 'Lo primero que se ve al abrir la puerta.' },
]

export default function Gallery() {
  return (
    <section id="inspiracion" className="gallery" aria-labelledby="insp-title">
      <header className="section-head">
        <h2 id="insp-title" className="section-title">Galería de inspiración</h2>
        <p className="section-sub">Momentos de la habitación con distintas luces. Así me la imagino terminada.</p>
      </header>
      <div className="strip" tabIndex={0} aria-label="Imágenes de la habitación, desplazá horizontalmente">
        {SHOTS.map((s) => (
          <figure key={s.file} className="shot">
            <img src={BASE + s.file} alt={s.title} loading="lazy" width="1280" height="800" />
            <figcaption>
              <strong>{s.title}</strong>
              <span>{s.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
