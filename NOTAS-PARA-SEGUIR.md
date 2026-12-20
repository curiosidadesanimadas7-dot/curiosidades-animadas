# Notas para seguir (estado a 2/12/2026) — pégalas en una conversación nueva si hace falta

## Qué es esto
Canal de YouTube **Curiosidades Animadas**, todo automático en GitHub Actions (repo público `curiosidadesanimadas7-dot/curiosidades-animadas`). Cada día a las ~4:30 (Madrid) genera un Short con Claude Sonnet vía `claude -p` en el plan Pro de Rubén, y lo sube privado y programado (se publica solo a las 18:30). Cada domingo a las 21:00 manda la **reseña semanal a su Gmail** (secretos `GMAIL_CORREO` y `GMAIL_CLAVE_APP`; ya no es una issue pública). Modal está parado: no reactivar. Rubén prefiere respuestas breves en español y que se le corrija si se equivoca. Nunca pegar tokens ni claves en el chat; los secretos los crea él. `gh` está instalado e iniciado en su PC.

## Decisiones recientes
1. **3 pilares** que rotan por día (`generar.sh` calcula el pilar): `peligro`, `dinero`, `espacio`. Cada vídeo lleva `"pilar"` en `resumen.json`; la reseña los compara.
2. **Filtro «qué hay en juego»** y reglas de gancho en `skill-videos/automatizacion/canales/curiosidades-animadas.md` (fotograma 0 en grande, cifra brutal antes del segundo 3).
3. **Desde el 2/12 los vídeos diarios son 2D** (`ESTILO_VIDEO=2d` por defecto en `skill-videos/automatizacion/generar.sh`). Si falla: `ESTILO_VIDEO=3d`. Es el primer vídeo completo con el motor 2D: **revisar el del día** (fotogramas, fallos, cupo gastado).
4. Rubén **autoriza mezclar tramos 3D dentro de los vídeos 2D** cuando ayude a explicar algo.
5. Rubén dice que **le gustan dos estilos de referencia** (vídeos en la carpeta del proyecto `C:\Users\ruben\Desktop\CURIOSIDADES ANIMADAS YT`):
   - `videoplayback (2).mp4` — historia del espía Garbo: 2D plano, muñecos vestidos con contorno, decorados cargados de detalle, atrezo con texto (mapa, calendario, periódico, corcho), un corte cada ~1,2 s. **Ya construido** en `skill-videos/plantilla2d/`.
   - `videoplayback (4).mp4` — «de la 1G a la 5G»: estilo EXPLICATIVO sin personajes, fondo oscuro con degradado y brillo (un color por concepto), objeto héroe pulido y con volumen (móvil, antena, grifo, coche), ondas de neón animadas, iconos (candado, 0101), metáforas visuales, subtítulos pequeños ARRIBA con la palabra clave en recuadro azul. **Pendiente de construir.**
   - `videoplayback (5).mp4` (136 s, canal «1Cell1Life», «por qué crujen los nudillos»): estilo CIENTÍFICO con diagramas 2D planos de anatomía (corte de la articulación del dedo con tendones, cartílago y burbuja), fondo oscuro casi negro, **regla de escala** abajo a la izquierda («2 cm», «5 mm»), **indicador de PRESIÓN** arriba a la derecha, **gráficas** que se dibujan (tamaño de la burbuja en ms), **años** como título (1971, 2015 CANADÁ, 2018), vista de microscopio con moléculas, repetición en cuadrícula («36.000 crujidos»), radiografía y firma final. Cambios de zoom continuos entre escalas. **Pendiente de construir** junto con el modo explicativo.
   - Hay más vídeos en Descargas (`Grabación 2026-11-25 215922.mp4`, `videoplayback (1).mp4`) que Rubén aún no ha confirmado.

## Lo construido (todo en `skill-videos/`)
- `plantilla2d/motor/estilo2d.js`: muñecos SVG (9 trajes, 10 sombreros, 14 caras, 10 poses, `pj.habla` abre la boca), decorados (`despacho`, `calle`, `playa`, `palacio`, `embajada`, `campo`), atrezos (`calendario`, `documento`, `cartel`, `periodico`, `corcho`), `await mundo.mapa(...)` con datos reales (d3-geo + world-atlas por CDN), cámara con zoom/cortes, `mundo.dibujar(svg)` para lo propio.
- `plantilla2d/ESTILO2D.md`: la guía que lee Claude cada día. `plantilla2d/index.html`, `escena.js` de ejemplo.
- `generar.sh` antepone un encargo «ESTE VÍDEO ES EN 2D» e ignora lo 3D.
- Motor 3D intacto en `plantilla/motor/estilo3d.js`, con 5.023 modelos en `modelos/` (catálogo en `modelos/CATALOGO.md` + `modelos/catalogo/<tema>.md`), escenarios `habitacion, ciudad, bosque, playa, montana, volcan, mar, cuerpo, nieve, desierto, espacio`, personajes vestidos 3D (`traje`) y `mundo.alfombra`.
- `ESTADO.md` lleva una fila por cada cambio.

- **Separación 2D/3D (2/12):** en 2D, `generar.sh` usa `automatizacion/prompt2d.md` y `skill-videos/SKILL2D.md` (sin nada de 3D), copia `plantilla2d/` y borra `motor/estilo3d.js`; `plantilla2d/index.html` ya no carga three.js. El 3D sigue en `prompt.md`/`SKILL.md`/`plantilla/` para `ESTILO_VIDEO=3d`.

- **Vídeo de reserva (3/12): quitado el mismo día.** Rubén prefirió dejar ese hueco de cupo (14:40) para el canal nuevo. Si hace falta una reserva puntual, se genera a mano cuando sobre cupo (`PILAR_DESPLAZA` en `generar.sh` permite otro pilar).

- **Dos vídeos al día (16/12):** workflow a las 00:00 (vídeo 1) y 05:15 (vídeo 2) hora de Madrid; el 2.º lleva el pilar siguiente y el estilo contrario al 1.º. Vigilar el consumo del plan Pro (ventana de 5 h y semanal). Los vídeos duran 30-35 s (85-100 palabras).

## Pendiente (en este orden)
00. **Lunes 21/12, tras la reseña del domingo 20/12:** si lo de la duración (30-35 s) ha ido bien o mal, activar el horario nuevo copiando `skill-videos/automatizacion/horario-propuesto.json` sobre `horario.json` (dos franjas: comida y noche) y comparar visitas a las 48 h por franja.
0. **Miércoles 17/12 (el límite semanal se restablece a las 4:00):** con 2 vídeos al día en marcha, mirar en claude.ai → Ajustes → Uso cuánto ha gastado el semanal a mitad de semana. Si va por debajo del ~40 %, subir a 3 al día (2 en una ventana y 1 en otra; hacen falta más huecos de publicación en `horario.json` y soporte en `cuando.mjs`). Máximo razonable 3; 4 no (poco beneficio). Y mirar si los vídeos de 30-35 s retienen mejor (reseña del domingo 20/12).
1. **Revisar el vídeo 2D de mañana** cuando Rubén diga «revisa el vídeo de hoy» (artefacto de la ejecución en Actions; sacar fotogramas con ffmpeg; mirar cupo en claude.ai → Ajustes → Uso).
2. **Modo explicativo** en `plantilla2d` (estilo `videoplayback (4).mp4`): fondos con degradado y brillo, objetos héroe (móviles, antena, grifo, coche), ondas de neón animadas, contadores, subtítulos arriba con palabra clave en recuadro; decidir 2D con degradados/glow (más barato en cupo) y reservar 3D para volumen real.
3. **Modo mixto 2D+3D**: un canvas 3D con `estilo3d.js` visible solo en tramos pedidos; copiar `modelos/` al proyecto solo si el vídeo los usa.
4. Analizar el resto de vídeos de referencia de Rubén (tecnología, espacio…) y añadir lo que falte (decorados, atrezos, efectos).
5. Elegir con datos qué pilar rinde mejor tras 3-4 semanas de reseñas; ver si los vídeos de 60-75 s rinden más que los de 45 s.

## Cosas a tener en cuenta
- Cada vídeo se genera con Sonnet; un 2D denso gasta más cupo del Pro (medirlo antes/después).
- Los vídeos diarios se publican solos a las 18:30; un fallo del motor nuevo se vería en público.
- Rubén me pidió que le avisara cerca del 85 % de contexto y que, antes de acabarse, le diera todo para pegarlo en otra conversación (este archivo cumple esa función).

## 16/12 — Vídeo LARGO de prueba (sábados)
- El **2.º vídeo del sábado** (run 05:15 Madrid) sale LARGO: 55-65 s de voz, 53-71 s de vídeo, 3D, forma B (protagonista, giro). Lo decide `LARGO` en `generar.sh`
  (`SLOT=2` y sábado en Madrid; forzar con `LARGO=1|0`). Se apunta `largo.txt` y el registro lleva `largo: true`.
- Referencia: `videoplayback (12).mp4` («Hizo su puente 15 CM más corto… a propósito», 9,8 M, 73 s, ~35 planos).
- Primera vez: **sábado 20/12**. Revisar a las 48 h (visitas y retención) contra los cortos de esa semana. Si gana claro, subir a más.
- Cambios del mismo día: más luz/color en 3D, subtítulos 70 px, regla «te toca a ti», títulos con contradicción.

## 16/12 — Gancho y respuesta (brief v3)
- Fuente: vídeo `TPDYXvPwMk8` (estudio de 750 Shorts de 22 canales; cifras resumidas por Gemini, sin verificar).
- Nuevo: primera frase = acción/situación rara (no un dato); respuesta en el último 10 %; giro cada 10-15 s; guion escrito al revés (última frase primero).
- Se ANULAN: «el dato fuerte ya (s 2-8)» (15/12) y «cifra brutal antes del segundo 3». Primeros vídeos con la regla nueva: los del 17/12 en adelante.
- Comparar a los 3-4 días: visitas y «se quedaron viendo» frente a los del 15-16/12. Si empeora, volver atrás (commit anterior a este).

## 16/12 — Ideas de la skill «editar-reels-claude» (Viegas Estudio), solo como inspiración
- Nuevo `automatizacion/masterizar.sh`: audio a -14 LUFS, pico <= -1,5 dB, sin recodificar el vídeo. Guarda `video-sin-masterizar.mp4`. Probado: -16,25 → -14,4 LUFS.
- Nuevo `automatizacion/revision.sh`: `revision.txt` con ✓/✗ (duración, volumen, pico, subtítulos >= 0,4 s, portada, resumen). Solo informa; no bloquea.
- Los dos se llaman desde `generar.sh` antes del «Hecho». **Sin probar aún en una ejecución real de GitHub** (comprobar el 17/12 que `video.mp4` sigue pasando a YouTube).
- Brief: sección «Sonido, ritmo visual y zonas seguras» (golpe en el fotograma 0, una idea a la vez, zonas 220/380/140 px, rebote suave, zooms <= 10 %).
- Descartado: entrevistas de la skill, recorte del sujeto, cortes de silencios. Música de fondo: pendiente (SynthFlow necesita Chrome; probar en local antes).

## 17/12 — Vídeo largo adelantado a la noche 17→18
- A petición de Rubén, el **2.º vídeo del 18/12** (run de las 05:15) sale LARGO. Se activa con `automatizacion/largo-fechas.txt` (fechas AAAA-MM-DD en hora de Madrid; el 1.º hueco no se ve afectado). Los sábados siguen saliendo largos.
- Revisar a las ~06:30 del 18/12: duración 53-71 s, `revision.txt`, 3D, que se haya programado. Si falla, no hay vídeo 2 ese día.

## 17/12 — Piezas del catálogo de HyperFrames
- `count-up` (contador que sube) instalado y restilizado (letra gorda amarilla con borde ciruela) en `plantilla/` y `plantilla2d/compositions/components/`. Probado con `snapshot` en la escena 3D de ejemplo: sube de 0 a 250 t bien. Explicado en `prompt.md`/`prompt2d.md` («Contador de cifras»).
- `camera-shake` y `headline-slam` instalados solo en la copia de prueba, SIN probar ni integrar. Pendiente.
- Aún no ha corrido en una ejecución real de GitHub (el 18/12 a las 05:15, vídeo largo, será el primero con la plantilla nueva).

## 17/12 — Estilo Ricks Clips (primera prueba, solo plantilla2d)
- Motor 2D ampliado: trajes `piloto, comandante, cubierta, mecanico, cientifico`; sombreros `casco-piloto, orejeras`; bigote `manillar/cepillo`, `patillas`, `pecas`; caras `pillo, orgulloso`; decorados `portaaviones, laboratorio`. Documentado en `plantilla2d/ESTILO2D.md`.
- Regla nueva de **planos más abiertos** (mitad generales, zoom ≤ 1,7 en 2D) en el brief. Con zoom 1 el centro es y=960 (si no, banda negra).
- Probado solo con `snapshot` en local (`prueba-personajes-2d-v2.jpg` en la carpeta de Rubén). Pendiente: más personajes y decorados, caras más expresivas, y el 3D (que sigue con muñecos lisos).
- 17/12 (tarde): cabezas 2D rehechas a petición de Rubén: forma de huevo con mandíbula y barbilla, orejas, un 16 % más pequeñas (`scale(0.84)`) y `cabello: "#color"` (mechones laterales). Comprobado con `snapshot` (`prueba-personajes-2d-v3-cabezas.jpg`).
- 17/12 (tarde): cámara 2D más abierta y que se acerca despacio: `empuje` por defecto 0.10, zoom máx. 1,6, planos generales/medios con personajes enteros (pies a y≈1780 para no chocar con los subtítulos). Visto en snapshots.
- 17/12 (tarde): **música tranquila de fondo** (`automatizacion/musica.sh`, se ejecuta antes de `masterizar.sh`): acordes suaves generados con ffmpeg (sin copyright), -11 dB bajo la voz y bajan solos cuando habla (sidechain). Probado solo con un tono de voz de mentira: funciona técnicamente, **no la he oído**; Rubén debe escucharla en el vídeo de mañana. Sonidos (whoosh/golpe en `sfx.json`) y transiciones ya estaban en los prompts.
- 17/12 (tarde): **guiones y títulos**: nuevo apartado «Historias reales que enganchan» en el brief (2 de cada 3 vídeos = historia real con nombre, lugar y fecha; gancho de acción; giro cada 10-15 s; bucle) y `generar.sh` mete «Forma obligatoria de hoy»: si en los 2 últimos vídeos hubo una C, hoy toca A o B (ahora mismo los 2 últimos son C,C). Títulos: prohibido acabar en «lo peor es que…» y el formato «afirmación: explicación»; 6 plantillas para alternar. No probado en una ejecución real: se verá en el vídeo de las 00:00.
- 17/12 (noche): **movimiento constante** (pedido de Rubén: «parecen imágenes»). Motores: 2D (`estilo2d.js`) y 3D (`estilo3d.js`) mueven siempre brazos y cabeza un poco (más si `habla` en 2D). Prompts 2D y 3D + `ESTILO2D.md`: sección «Movimiento constante» (cambiar poses en cada plano, nada quieto más de 1,5 s, decorado con movimiento). Comprobado con `snapshot` en los dos motores (renderizan sin errores), **sin vídeo de prueba y sin verlo en movimiento**: el balanceo es suave (±7°) y puede quedarse corto; ajustar según lo que diga Rubén.
- 17/12 (noche): corregido un error mío en `ESTILO2D.md`: con `escala` 1 y pies en y=1780 las cabezas TAPAN los subtítulos; en planos generales usar `escala` 0.75-0.8 y pies en y≈1800.
- 17/12: Rubén dijo que la retención del último vídeo era del 31 % con ~300 visitas a la hora y media (sin saber la métrica ni el vídeo). Pendiente: captura de Studio y mirarlo a las 48 h.
- 18/12 (madrugada): visto el corto (2D, John Young y el bocadillo) y el largo (3D, Barry Marshall; 65 s, -14,3 LUFS) del 18/12: historias reales bien; 3D con muñecos sin detalle y cámara cerca (personaje cortado); 2D con subtítulos tapando cuerpos.
- 18/12: **todos los vídeos en 2D** (también el largo) hasta que el 3D mejore: `generar.sh` usa 2D por defecto; `ESTILO_VIDEO=alterna` vuelve a alternar. **Subtítulos 2D subidos a y≈1170-1246** y el motor 2D **limita** cada personaje a `escala` ≤ 0.85 y pies en y ≥ 1740 (comprobado con snapshot: cabezas por debajo del subtítulo). Pendiente para el 3D (si se retoma): oficios/caras/pelo como el 2D y cámara más lejos (Sonnet no cumple «planos abiertos» en 3D). Pendiente: ver el movimiento de manos en un vídeo real y comparar visitas 3D vs 2D.
- 18/12 (tarde): Rubén grabó el largo en YouTube; Gemini (audio) dijo: voz lenta (~2,4 pal/s), TTS plano, pausas largas, música muy tenue (bien, no tapa), **efectos de sonido casi ausentes** (Sonnet no los ponía). Cambios: (1) `voz.sh`: estilo «ágil y con energía» + voz acelerada ×1,05 con el transcript ajustado (`VEL=1` lo quita; probado con un guion corto: 8,0 s → 6,7 s, transcript coherente); límites de duración bajados (voz 26-36 s corto / 50-65 largo; vídeo final 24-46 / 48-72) porque ahora salen más cortos. (2) Nuevo `sfx_auto.sh` (antes de `musica.sh`): detecta los cortes del vídeo renderizado y mete un golpe en t=0 y un whoosh por corte (generados con ffmpeg; se salta si el vídeo ya trae `sfx.json` propio). Probado en el corto del 18/12: 21 cortes; Gemini dice que están a tiempo, bien de volumen y naturales (opinión de Gemini, yo no los he oído). **Riesgo:** los vídeos pueden salir más cortos de 30 s; vigilar.
- 18/12 (tarde): **horario nuevo activado** (decidido por Claude, a petición de Rubén): `horario.json` ← lunes-jueves 20:30 («mejor», 1.er vídeo) y 15:30 («segunda», 2.º vídeo); viernes 20:00 y 15:30; sábado 19:00 y 11:30; domingo 19:30 y 12:00. Razón: el público de 14-25 sale del instituto hacia las 14:30-15:00 y los Shorts se ven más por la noche. **Es una hipótesis**, sin medir. Revisar con las visitas a las 48 h por franja tras 2-3 semanas. `horario-propuesto.json` queda como referencia antigua.
- 19/12: Rubén: «la retención está en la mierda». Revisados los 2 vídeos del 19/12 (fotogramas + Gemini): arranque sin tensión (chica sonriendo en una tragedia; 3 s el mismo plano sin texto), biografía/trámites, planos de relleno. Cambios: sección «RETENCIÓN: LOS PRIMEROS 3 SEGUNDOS» (prompts 2D/3D y brief; manda sobre lo anterior), corto de 25-30 s, voz tipo «cotilleo urgente» ×1,10. **No probado en una ejecución real** y sin la curva de retención de Studio. Pendiente: ver si el vídeo largo del sábado se quita.
- 19/12: **vídeo largo desactivado** (también los sábados): `LARGO` vale 0 salvo que se fuerce con `LARGO=1`. Retomarlo cuando los cortos retengan bien.
- 20/12: Rubén: «se nota mucho que son de IA» (no quiere poner su voz). Cambios: (1) líneas con temblor en 2D (filtro SVG en `estilo2d.js`); (2) voz rotando entre 6 voces de Gemini (`voz.sh`, probadas las 5 nuevas; `VOZ=` fija una); (3) **fotos reales** de Wikimedia Commons con `automatizacion/fotos.mjs` (solo dominio público, CC0 o CC BY; sin SA/NC/ND), bloque `.foto` en la plantilla 2D y créditos añadidos a la descripción; (4) prompt: guion hablado con opiniones y sin muletillas. Probado en local (temblor + foto, render 8 s en 17 s en PC; **en GitHub sin GPU puede tardar bastante más**). No probado en una ejecución real. Ojo: hay pocas fotos libres y algunas búsquedas traen homónimos (Newport de EE. UU.): revisar los primeros vídeos con foto.
- 20/12: Rubén: usar el margen de tiempo para mejorar. **Segunda pasada**: `automatizacion/revisor.py` (Gemini mira y escucha el vídeo; solo fallos graves) → si los hay, `generar.sh` lanza otra vez Claude (máx. 40 turnos) para arreglarlos y re-renderizar; si falla o cambia la duración, se queda el primero. `ARREGLO=0` lo apaga. **Gasta más cuota Pro** (el margen era de tiempo de GitHub, no de cuota): vigilar el uso semanal. El revisor está probado en local (detectó bien un vídeo de prueba incoherente); la segunda pasada de Claude NO está probada. En el log de Actions buscar «Segunda pasada».
- 20/12: Rubén vio un vídeo de una cafetera: animación perfecta, pero la explicación no se entendía. Regla «Que lo entienda cualquiera» en prompts y brief (cadena sin saltos, sin tecnicismos, rótulos y flechas), y el revisor lo comprueba. En el historial no hay vídeo de cafetera: preguntar de dónde era.
- 20/12: Rubén: **la voz va muy rápido**. `voz.sh`: ya no se acelera (`VEL=1`) y estilo «despacio y claro»; guion 60-70 palabras. Medido con 47 palabras: 20,8 s (2,26 palabras/s). Sin oír por Claude. (El comentario del café era para otro canal; la regla de «que lo entienda cualquiera» se dejó.)
- 20/12: «no tan lento»: ritmo intermedio (estilo «conversación normal», ×1,03; muestra 2,7 palabras/s), guion 70-80 palabras.
- 20/12: Rubén: el vídeo de la app acababa a medias («quería…») y no decía el nombre del chico. Quitada la regla de bucle con frase cortada en prompts y brief; el protagonista se nombra siempre. No probado en ejecución real.
- 20/12: **vuelve la alternancia 2D/3D** por defecto (Rubén: seguimos alternando) para comparar con datos; ESTILO_VIDEO=2d|3d fuerza uno. Las reglas de retención, voz y final valen para ambos.
- 20/12 (Studio, Rubén): LÍNEA BASE para medir los cambios del 19-20/12. «Quitar 1 céntimo» (mejor): se quedaron 49,5 % / saltaron 50,5 %, 1,1 K vistas, 512 usuarios únicos, 123 % visto. «Gas sin olor» (peor): 44,9 % / 55,1 %, 1,1 K vistas, 500 únicos, 52 % visto, caída fuerte hacia el s 5. Ambos ~2,1-2,2 vistas por usuario y ~99 % del feed de Shorts (miniatura/título casi no pesan). Los dos se estancan en ~1,1 K: la tanda de prueba de YouTube depende de «se quedaron viendo». Objetivo: subir ese % en los vídeos nuevos. Mirar ese dato primero en cada vídeo.
- 20/12: «Sonda» (ya con las reglas de retención del 19/12, sin temblor/voces/fotos): se quedaron 46,0 % / saltaron 54,0 %, 1,1 K vistas en ~10 h, 97,6 % feed. Los 3 vídeos medidos están en 45-50 %: las reglas de gancho no lo movieron (n=1). Con la alternancia 3D/2D comparar «se quedaron viendo» por estilo.
