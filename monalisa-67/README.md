# Monalisa 67
Cortometraje animado 3D de comedia absurda para TikTok. Video final: `renders/monalisa67_final.mp4`. Subtitulos: `subtitles/monalisa67.srt`.

## Reproducir
```bash
python3.13 -m venv .venv && .venv/bin/pip install -r requirements.txt
bash scripts/descargar_voces.sh            # modelos TTS a voices/modelos
.venv/bin/python scripts/voces.py          # doblaje + visemas
.venv/bin/python scripts/render.py renders/cuadros todo --res 540x960 --spp 2
.venv/bin/python scripts/audio.py          # musica, efectos y mezcla
.venv/bin/python scripts/montaje.py renders/cuadros renders/video.mp4
ffmpeg -i renders/video.mp4 -i audio/mezcla.wav -af "volume=1.5dB,aresample=192000,alimiter=limit=0.8:level=false,aresample=48000" -c:v libx264 -crf 25 -maxrate 3M -bufsize 6M -c:a aac -b:a 256k -shortest renders/monalisa67_final.mp4
```
Un solo plano de prueba: `scripts/render.py /tmp/p 404 --res 270x480 --spp 8 --at .3,.7`

## Voces con ElevenLabs (opcional)
No hay clave configurada, asi que el video usa voces locales. La integracion esta escrita pero **no se ha probado contra la API real**. Define `ELEVENLABS_API_KEY` y los `EL_VOICE_*` de `.env.example`, y ejecuta `scripts/voces.py --provider elevenlabs`. Requiere volver a renderizar porque cambian los tiempos.

## Licencias de las voces
Piper: davefx (CC0), sharvard (CC-BY 3.0, Univ. de Edimburgo), ald (Unlicense), claude-high (Apache-2.0). Kokoro-82M (Apache-2.0). Fuentes Luckiest Guy, Anton y Bangers: ver licencias en `assets/fonts`. Musica y efectos: sintetizados en `scripts/audio.py`.
