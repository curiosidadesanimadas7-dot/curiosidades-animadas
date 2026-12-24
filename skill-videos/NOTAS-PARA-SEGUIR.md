- 17/12 (tarde): +decorados `banco`, `nave`, `consulta`; +trajes `astronauta`, `banquero`; +`casco-astronauta`; ojos y cejas más grandes. Probado solo con `snapshot` (`prueba-decorados-2d-v4.jpg`). Falta: más detalle en el suelo/primer plano y probar un vídeo real completo en 2D.
- 17/12 (tarde): Rubén descartó la cabeza ovalada: **cabeza redonda** con orejas, 16 % más pequeña, `cabello: "#color"` (peinado con flequillo si no hay sombrero), bigotes (`manillar`/`cepillo`) y cejas gruesas. Probado con `snapshot` (`prueba-cabezas-redondas-v5.jpg`).

## 23/12: vídeo sin voz y finales más largos
- El vídeo de las 00:00 del 23/12 (Jerome Jacobson, cupones) salió SIN voz (solo música y efectos; se vio en el audio: -21,9 LUFS antes de masterizar). Causa no encontrada (el render no deja rastro). Los otros 3 vídeos del estilo nuevo sí tenían voz.
- Nuevo `automatizacion/comprobar_voz.sh` (lo llama generar.sh tras el render): transcribe el audio del vídeo; si suena menos del 60 % de las palabras, mezcla `assets/voz.wav`; si aun así no suena, el vídeo falla y no se sube.
- Rubén (23/12): el vídeo de los astronautas sin oxígeno (Apolo 13) no contaba el final. Ahora los 3 prompts permiten hasta 40 s si hace falta contar la resolución (voz.sh avisa solo fuera de 24-40 s).

## 21/12 (tarde): estilo nuevo «muñeco», activo en el canal
- `ESTILO_VIDEO=muneco` es el valor por defecto (mundo 3D de colores planos, muñecos de cabeza redonda, cámara que viaja, una palabra en pantalla). `2d`, `3d` y `alterna` siguen disponibles. El vídeo largo sigue en 2D.
- Motor en `plantilla-muneco/` (22 lugares en `motor/lugares.js`), guía en `ESTILO.md`, encargo en `automatizacion/prompt-muneco.md` (copia de prompt2d.md adaptada: una regla nueva de guion hay que ponerla en los tres prompts).
- Muestra real en GitHub (Apolo 12, 30,8 s, sin subir): 36 min de ejecución. La segunda pasada de Gemini no corrió (503/429).
- Para hacer una muestra sin subir: Actions → Vídeo del día → Run workflow desde una rama que no sea main (nunca sube) o con `sin_subir=1`.
- Comparar visitas y retención a partir del 22/12 con los 2D/3D.

## 21/12: estilo de contar y más escenarios
- Aplicado al canal lo estudiado en Ricks Clips (reglas en prompt.md y prompt2d.md): primera frase = acción rara de persona real, protagonista contra alguien, cámara que viaja, luz que marca el tiempo, mínimo 4 lugares, pegatinas 2D. Duración y texto gigante inicial sin cambios. Siguen siendo curiosidades e historias reales.
- Nuevos: 15 decorados 2D, 11 escenarios 3D (cocina, aula, cárcel, banco, puerto…) y pegatinas .tarjeta/.globo/.cifra/.flecha. Probados en local en fotogramas, todavía no en un vídeo real.
- El experimento del muñeco Bruno (cuento inventado) queda solo en el PC de Rubén (prueba-ricks/); no está en el canal.

## 24/12: subida automática PARADA
Rubén pidió detenerla. El horario (`schedule`) de `.github/workflows/video-del-dia.yml` está comentado; para reactivar, quitar los `#`. El lanzamiento manual sigue funcionando (en main SÍ sube). La reseña del domingo sigue activa.
