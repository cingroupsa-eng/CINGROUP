---
name: ahorro-tokens-monalisa
description: Flujo de trabajo de bajo consumo de tokens para el corto animado monalisa-67. Usar al editar, re-renderizar o continuar cualquier escena, personaje, voz o sonido de monalisa-67.
---
# Ahorro de tokens: Monalisa 67
1. Lee SOLO `monalisa-67/PROJECT_CONTEXT.md` y `PRODUCTION_STATUS.md`. No explores el resto del repo (es una web Next.js sin relacion).
2. Localiza el plano por id y lee solo ese bloque: `grep -n "'404'" scenes/planos.py` y despues 8 lineas.
3. Personaje: `grep -n "^def perro" characters/personajes.py`. Linea de dialogo: `grep "p01" scenes/guion.py`.
4. Valida barato antes de renderizar: `render.py DIR 404 --res 270x480 --spp 8 --at .3,.7` y una sola hoja con `hojacontacto.py`. Nunca abras cuadros uno a uno.
5. Re-renderiza solo lo cambiado: borra `DIR/404_*.jpg` y relanza; el render es reanudable.
6. Si cambia una voz, cambian los tiempos: vuelve a renderizar los planos que usan esa linea y regenera `audio.py`.
7. No releas archivos sin cambios ni pegues logs; filtra con `grep -E "Error|^OK"`.
8. Al terminar, actualiza `PRODUCTION_STATUS.md` en menos de 5 lineas.
