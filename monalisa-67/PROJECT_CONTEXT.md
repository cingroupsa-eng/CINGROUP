# Contexto (leer primero)
Corto vertical 1080x1920, 30 fps, español latino. Pipeline 100% por codigo: Blender (`bpy`) + Cycles CPU.

| Archivo | Que contiene |
|---|---|
| `scenes/guion.py` | Dialogos literales (subtitulo) + texto para TTS |
| `scenes/planos.py` | 56 planos: set, lineas, actores, animacion, camara, fx, sfx, musica |
| `scenes/sets.py` | Decorados, utileria, confeti, humo |
| `characters/personajes.py` | 15 modelos sobre un rig comun |
| `animations/acciones.py` | Acciones reutilizables (idle, walk, run, b67, caer, ENOJO, SORPRESA...) |
| `scripts/motor.py` | Rig universal, boca deformable, ojos, materiales |
| `voices/voices.json` | Voz por personaje (motor, tono, formantes, ritmo, voice_id de ElevenLabs) |
| `scripts/{voces,render,audio,montaje}.py` | Fases de produccion |

## Decisiones
- Cycles a 720x1280, 3 muestras + OpenImageDenoise, sin light tree: ~2,3 s/cuadro en 4 nucleos. EEVEE sin GPU es mas lento.
- Planos de dialogo a 15 poses/s + interpolacion por flujo optico; planos de accion (`step=1`) a 30 reales. Se escala a 1080p en el montaje.
- El tiempo de cada plano sale de la duracion real de las voces (`voices/manifest.json`).
- La animacion es funcion pura de `t`: cualquier cuadro se puede renderizar suelto.
- Labios: visemas derivados del texto + energia del audio.
- Elenco original donde el guion citaba personajes con derechos: **El Krampus 67** (chivo navideño) y **Don Flan**, que saca una empanada. Baile, musica y avisos del sistema/celular tambien son originales.
- CR7 y Maduro son caricaturas satiricas; sus voces son sinteticas genericas, no imitaciones clonadas.
