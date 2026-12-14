# Dónde va esto y cómo seguir

> **Si eres Claude y acabas de llegar: lee este archivo entero antes de tocar nada.**
> Última actualización: 26 de noviembre de 2026 (mañana).
>
> **Resumen:** el canal Curiosidades Animadas va solo en **GitHub Actions**, en el repo público
> https://github.com/curiosidadesanimadas7-dot/curiosidades-animadas (gratis). El PC de Rubén no hace
> nada. **Modal está apagado** desde el 26/11 (Rubén no quiere pagarlo); `modal/` se queda de reserva. Para el segundo canal, lee
> `NUEVO-CANAL.md`.

---

## 1. Qué hace

Cada día a las **4:30 de Madrid** (a veces unos minutos tarde), GitHub Actions enciende un ordenador y:

1. Hace **un short** vertical de ~45 s (40-50) con la skill `videos-historia-ilustrada` (Claude monta el
   vídeo; Gemini pone la voz).
2. Lo **sube a YouTube en privado y programado** a la hora de `horario.json`, con título,
   descripción, hashtags y portada. **Solo si la generación terminó bien.**
3. Se apaga. Guarda el historial con un commit en el repo, y el vídeo y el registro 7 días como
   artefacto (pestaña Actions).

El vídeo no sale a las 4:30: sale solo a su hora (por ejemplo, el miércoles a las 17:30).

---

## 2. Decisiones ya tomadas (no las vuelvas a abrir)

| Decisión | Qué se eligió | Por qué |
|---|---|---|
| **Dónde corre** | **GitHub Actions**, repo público, `.github/workflows/video-del-dia.yml` | El PC no se despertaba. Modal entraba en lo gratis pero Rubén no quiere arriesgarse a pagar (26/11). Repo público = minutos gratis; el privado (2.000 min/mes) no llega |
| **La hora** | Dos crons UTC (2:30 y 3:30) y el primer paso deja pasar solo el que es 4:30 en Madrid | GitHub solo entiende UTC y hay cambio de hora |
| **Cuántos vídeos** | **Un short al día, y se sube** | Antes eran dos (uno a publicar y otro a revisar) |
| **Modelo de Claude** | `claude-sonnet-5-5` (en `generar.sh`) | Con Opus se acabó el límite del plan Pro a mitad de vídeo |
| **Cómo entra Claude** | Plan Pro de Rubén, con `CLAUDE_CODE_OAUTH_TOKEN` (sale de `claude setup-token`) | No gasta créditos de API. **El límite del Pro es uno para toda la cuenta** |
| **La voz** | Gemini `gemini-3.8-flash-tts`, voz **Charon** | Kokoro sonaba robótica y ElevenLabs costaba 22 $/mes |
| **Duración** | **~45 s: guion de 120-140 palabras**, voz 40-50 s (cambio del 28/11; antes 55-70 s y 160-190 palabras) | Retención: más gente lo ve entero y se repite en bucle; render un 25 % más corto. Charon va a 2,75-3,1 palabras/s. Revisar en YouTube Studio |
| **Temas** | **Curiosidades que de verdad flipen** según la semana temática, o **una noticia TOCHA** si la hay. Nada de libro de texto (cambio del 26/11) | Rubén: «el de hoy es un tostón». Claude busca y comprueba con **WebSearch/WebFetch** (permitidos en `generar.sh`) |
| **Semana temática** | Lun videojuegos · Mar historia · Mié tecnología · Jue ciencia · Vie la curiosidad más bestia · Sáb cuerpo/«¿qué pasa si…?» · Dom dinero y el mundo. **Una noticia TOCHA (últimas 48 h, en todas partes, comprobable) manda sobre cualquier día**; un tema fijado manda sobre todo. Revisar con datos de YouTube Studio a las 4 semanas (≈ 24/12) | Datos públicos: viernes, mejor día para Shorts; lunes y martes, algo mejor para videojuegos; en educación el día casi no importa |
| **Tema fijado a mano** | `canales/curiosidades-animadas-idea.md`: si existe, manda; `dia.sh` lo borra cuando el vídeo sale bien | Para que Rubén elija el tema de un día concreto |
| **Animaciones** | Si explica cómo funciona algo, **la cámara entra en el objeto** y se ve el mecanismo (receta en `prompt.md`, «El porqué se ENSEÑA») | Rubén: «que el plano se meta en la gota y lo explique visualmente» |
| **Estilo de los guiones** | Gancho en el primer segundo, como los 4 shorts de ejemplo | Ver el brief `canales/curiosidades-animadas.md` |
| **Formas de contar** | A) historia real como thriller (historia), B) mini-historia con personajes que demuestra el dato, lo inventado se dice en la descripción (curiosidades, ciencia, videojuegos), C) explicación directa con números (actualidad, tecnología, cuerpo). Se mezclan con lo de antes. `guion.md` apunta cuál se usó | Ejemplos de Rubén del 26/11: Comandante Porqué (espía Garbo), Timeless moments (tren con neumáticos), rjavie (contraseñas) |
| **Miniatura** | `portada.jpg` **vertical 1080×1920**, fotograma con cara expresiva y el texto grande arriba (gancho blanco + clave amarilla) | La de 1280×720 se subía («Portada puesta») pero en los Shorts no se veía (26/11) |
| **Cuándo se pone la miniatura** | `subir.mjs` espera ~12 min después de subir y luego llama a `thumbnails.set` (hasta 3 intentos) | En los Shorts, YouTube solo se queda la portada si el vídeo ya está procesado. El permiso `youtube.upload` no deja leer el estado (403), así que la espera es fija. 27/11: puse a mano la portada de los vídeos del 26 y 27. **Sin confirmar que YouTube la muestre en los Shorts**; si no, se pone en YouTube Studio desde el ordenador |
| **Montaje (27/11)** | 14-18 planos en ~45 s (cada 2-3,5 s), ninguno quieto; plano SIN personajes cuando la voz nombra un objeto o una cifra; exageraciones visuales; todo vivo con lo importante en un color chillón; rayos de luz falsos (conos transparentes) | Prompt de Rubén (hecho con Gemini a partir de un vídeo de referencia). Se quitó lo de Midjourney/Kling/ElevenLabs: aquí todo es three.js y Gemini |
| **Subtítulos** | 1-3 palabras por golpe, 58 px, borde negro grueso (`subtitulos.mjs`) | Antes 2-5 palabras a 46 px |
| **Efectos de sonido** | `sfx.json` + `node sfx.mjs` (biblioteca de Pixabay de media-use: uso comercial, sin créditos). Whoosh en cortes, golpe en impactos, pop, tictac… a volumen 0,3, por debajo de la voz | Probado el 27/11 con un render corto: se oyen sin tapar la voz |
| **Forma B en 5 actos** | Gancho + dato → burla + regla → prueba extrema → a lo grande + error → caos, porqué y cierre en bucle. No se fuerza en historia real ni en noticias | Mismo prompt |
| **2D encima del 3D (28/11)** | Señales, iconos, flechas, cifras y gráficos van como **pegatina 2D** (`.pegatina` en `index.html`: emoji o SVG, entra con golpe y se balancea). Emojis con `fonts-noto-color-emoji` en GitHub | Rubén: la señal de prohibido en 3D sobre la sandía «se ve raro». Probado con render corto |
| **Que nada se corte** | Lo que hay que leer: `empuje` ≤ 3 y entero también al final del plano; nada en los 140 px de la derecha ni bajo 1400 px. Claude revisa **dos snapshots por plano** (inicio y antes del corte) buscando cortes, tapados, cosas que se atraviesan o flotan | Rubén: el gráfico de años se salía con el acercamiento |
| **Que se reconozca todo** | Nada de bultos genéricos: emoji si existe, forma característica si es 3D, etiqueta 2D en lo microscópico/abstracto, y se llega desde algo conocido | Rubén (28/11): en un vídeo no se identificaba un bulto morado con bolitas ni una bola verde con un palo, y «¡ROCE!» se salía por el borde |
| **Suelo sin temblor (28/11)** | En `motor/estilo3d.js`: juntas de adoquín, baldosa y madera algo más suaves y difuminadas, anisotropía 16, y la cámara de las sombras fija por plano y encajada en su rejilla. **Único cambio hecho al motor**: arregla un fallo, el aspecto es el mismo | Rubén: «el suelo está todo el rato temblando». Medido en render de prueba: píxeles del suelo que saltan entre fotogramas, adoquín 7,1 % → 0,1 %, baldosa 2,3 % → 0,1 % |
| **Luz más bonita (29/11)** | En `motor/estilo3d.js`, `FRAG_PINTURA`: volumen en la parte iluminada, luz de cielo en la sombra, brillo satinado y borde de luz (ni en caras ni en suelos o techos). En la pasada de tinta: sombra de contacto en rincones y apoyos (función `contacto`). **Cambio de aspecto pedido por Rubén** | Rubén: «necesitamos vídeos más bonitos». Comparado antes/después en el vídeo del arroz; sigue gratis en GitHub, sin Blender |
| **Modelos 3D de verdad (29/11)** | `skill-videos/modelos/`: 9 packs de Kenney (CC0, uso comercial sin citar; LICENSE.txt en cada pack), ~1.200 `.glb`, 29 MB. `mundo.modelo("pack/nombre", {pos, alto|ancho, giro, color})` en el motor (GLTFLoader de la CDN, material `pintura` + tinta), con `userData.tope` para apoyar cosas encima. `generar.sh` copia `modelos/` a cada proyecto; regla en SKILL.md y prompt.md: si hay modelo, se usa en vez de cajas. Catálogo en `modelos/CATALOGO.md`. Sombra de contacto afinada (radios 0,07/0,15/0,26 m, fuerza 0,5) | Rubén: «haz todo lo que creas que hace que el vídeo se vea mejor». Probado en escena de cocina: se reconoce todo al momento; render de 3 s correcto |
| **Escenario espacio (29/11)** | Motor: luz `espacio`, `mundo.estrellas()` y `mundo.planeta()` (tierra, gaseoso con anillo, rocoso, sol), texturas pintadas por código; regla en SKILL.md | Rubén: «necesitamos más planos, por ejemplo el espacio, y más renders para no tener que inventarlas». Probado con Tierra, Saturno, cohete, rover y astronauta |
| **Más modelos y escenarios (29/11)** | 19 packs Kenney más (animales, castillo, piratas, cementerio, Navidad, recreativas, plataformas, tienda, barcos, trenes, carreras, ciudad industrial y carreteras, pueblo, estación espacial, feria): 28 packs, ~2.750 modelos, 79 MB. Motor: `mundo.escenario()` (mar, cuerpo, nieve, desierto, espacio) con sus luces, y `mundo.particulas()`. CATALOGO.md con una línea por pack de para qué temas sirve | Rubén: «más, muchos más, pero solo úsalos cuando hablemos de cosas de ese estilo». Regla en SKILL.md y prompt.md: solo lo que pinta algo en el tema. Probados los 4 escenarios nuevos |
| **Objetos reales (29/11)** | `modelos/objetos/`: 368 objetos de Poly Haven (CC0) empaquetados como .glb con solo la textura de color a 512 px (155 MB). Fuera: naturaleza, rocas, edificios, armas de fuego y los de más de 3 MB de malla. En CATALOGO.md agrupados por tipo (electrónica, herramientas, comida, oficina…) | Rubén: «bájate modelos de cosas, objetos». Probado: taladro, cámara y prismáticos se reconocen y llevan la tinta del estilo |
| **Aún más modelos (29/11)** | 33 naves y sondas reales de la NASA (`modelos/nasa/`, dominio público; sin logos de la NASA ni dar a entender que respalda el canal), 6 packs KayKit CC0 (restaurante, ciudad, muebles, Halloween, base espacial, mazmorra; convertidos de .gltf a .glb) y 12 packs Kenney más (bloques de juguete, cuevas, minigolf, skate, coches de juguete, torres, edificios, canicas…). El motor carga Draco (los de la NASA vienen comprimidos). Total ~5.000 modelos, 342 MB | Rubén: «más cosas, de todos los ámbitos». Probado: Saturn V, Estación Espacial, Hubble, Perseverance, hamburguesa y cajas de KayKit |
| **Catálogo por temas (29/11)** | `modelos/CATALOGO.md` es un índice de 2,7 KB; la lista va en `modelos/catalogo/<tema>.md` (espacio, comida, casa, tecnologia, ciudad, naturaleza, historia, juegos; 5-28 KB cada uno). Regla: leer solo el del tema y buscar lo suelto con Grep. Se genera con el script `catalogo2.py` del scratchpad (también en `herramientas/catalogo.py`) | El catálogo entero eran 96 KB (~25.000 tokens) que Claude arrastraría durante todo el montaje: riesgo de agotar el límite del plan Pro |
| **3 pilares (30/11)** | El canal deja la semana temática y rota uno por día entre 3 pilares: `peligro` (peligros y cuerpo), `dinero` (dinero y cosas absurdas) y `espacio` (espacio y misterios). `generar.sh` calcula el pilar y lo pone en el encargo; `resumen.json` lleva `"pilar"`, el ledger lo guarda y la reseña del domingo compara pilares | Curiosidades al azar no dejan que el algoritmo aprenda a quién enseñarlas ni dan motivo para suscribirse. En 3-4 semanas se ve qué pilar retiene más y se queda ese |
| **Más lugares y arreglos (1/12)** | 6 escenarios nuevos (`habitacion`, `ciudad`, `bosque`, `playa`, `montana`, `volcan`) con sus luces; varios lugares en un vídeo con centros a 400 m y `corte: true`; `mundo.alfombra()` y antiparpadeo automático en lo plano pegado al suelo; fuera `desk_lamp_arm_01` (se veía como un hilo); reglas: mínimo 3 lugares por vídeo, variar ángulos y comprobar cada modelo en el fotograma | El vídeo del 1/12 pasaba entero en la misma habitación, con una alfombra que parpadeaba, una lámpara colgando de la nada y un despertador que parecía unas gafas. Rubén pidió más lugares y más ángulos |
| **Motor 2D (1/12, en pruebas)** | `skill-videos/plantilla2d/`: muñecos SVG vestidos (9 trajes, 10 sombreros, 10 caras, 10 poses), decorados (despacho, calle, playa, palacio, embajada, campo), atrezos (calendario, documento, cartel, periódico, corcho), mapa animado con datos reales (d3-geo + world-atlas desde CDN) y cámara de zoom. `ESTILO2D.md` es la guía para Claude. `generar.sh` lo usa con `ESTILO_VIDEO=2d`; por defecto sigue en `3d` hasta que un vídeo completo en 2D salga bien | Rubén quiere el estilo EXACTO de un vídeo de referencia, que es 2D plano. Probado: render de 3 s en 9 s y `check` sin errores. Falta una generación completa con Claude |
| **Alternancia 3D/2D (desde el 10/12)** | `generar.sh` alterna por día (10/12 3D, 11/12 2D…), guarda `estilo.txt`, el ledger lleva `estilo` y la reseña del domingo compara 3D contra 2D | Visitas públicas el 9/12: 3D (25/11-1/12) ~2.460 de media; 2D (2/12-8/12) ~1.140, ninguno por encima de 1.340. Pocos vídeos y otros cambios a la vez: hay que compararlos en paralelo |
| **Vídeos de 30-35 s (15/12)** | Guion de 85-100 palabras, voz 29-36 s, vídeo 30-37 s (`generar.sh` acepta 28-45 s; `voz.sh` avisa fuera de 29-36). El dato fuerte tras el gancho (s 2-8) y el contexto después del s 8. Alternancia 3D/2D sin tocar | Analytics 6-13/12: se ven ~21 s de 48; casi todos pierden 7-17 puntos entre el s 4 y el 8; 3D retiene mejor (63 % visto contra 50 %, solo 3 vídeos 3D) |
| **Dos vídeos al día (16/12)** | `video-del-dia.yml`: vídeo 1 a las 00:00 y vídeo 2 a las 05:15 (hora de Madrid), cada uno en su ventana de 5 h del plan Pro. Carpetas `1-publicar` / `2-publicar`, el 2.º con el pilar siguiente (`PILAR_DESPLAZA=1`) y el estilo contrario (`SLOT`): mismo día, 3D contra 2D. `cuando.mjs` ya da el hueco «mejor» al 1.º y el «segunda» al 2.º | Rubén quiere 2 al día. OJO: duplica el consumo del plan Pro y del límite semanal; vigilar claude.ai → Ajustes → Uso. Cuota de la API de YouTube: ~6 subidas al día |
| **Horario de publicación (16/12, en espera)** | Propuesta guardada en `automatizacion/horario-propuesto.json` (L-J 20:00 y 13:30; V 18:30 y 14:00; S 18:30 y 11:30; D 19:30 y 12:00). NO está activa: `horario.json` sigue con el de antes (18:00 y 21:00 entre semana…). Se activa tras la reseña del domingo 20/12 (copiar `horario-propuesto.json` sobre `horario.json`) | Para no mezclar dos cambios a la vez: esta semana se prueba solo la duración de 30-35 s. Con los datos actuales no se puede saber qué hora es mejor |
| **Reseña del domingo** | `.github/workflows/resena-domingo.yml`, domingos 21:00 Madrid: `semana.mjs` saca los números (YouTube Data + Analytics) → Claude escribe con `resena.md` (solo con esos números) → **issue en el repo**, que llega por email | Permiso de YouTube ampliado el 28/11 a `youtube.readonly` + `yt-analytics.readonly` (con `herramientas/renovar_permiso.py`). Analytics va con 2-3 días de retraso; «Vistos vs. omitidos» no sale en la API |
| **Gancho y final** | Primera frase ≤ 5 palabras y el fotograma 0 ya en movimiento. **Final en bucle**: la última frase enlaza con la primera y el último plano se parece al primero. La pregunta para comentar va en la descripción, no en la voz (26/11) | Consejos de retención de Rubén: si menos del 70 % se queda, falla el gancho; los bucles se ven más veces |
| **Comas** | Pocas en el guion; **ninguna en pantalla** | `subtitulos.mjs` las quita al escribir los subtítulos |
| **Subir a YouTube** | `privacyStatus: private` + `publishAt` | Es como funciona «Programar» |
| **App de Google** | **Publicada** | En modo prueba el permiso caduca a los 7 días |
| **El estilo del vídeo** | **No se toca** | Solo se cambian `escena.js` y las zonas marcadas de `index.html` |

---

## 3. El mapa de archivos

```
skill-videos-github/
├── ESTADO.md                 ← este archivo
├── NUEVO-CANAL.md            encargo para montar el segundo canal
├── .github/workflows/video-del-dia.yml   EL RELOJ: instala todo, lanza dia.sh, guarda historial
├── skills-extra/             las skills hyperframes y media-use (copiadas del PC)
├── modal/
│   └── curiosidades.py       la app de Modal, APAGADA (de reserva)
├── paginas/                  las dos páginas web de la app de Google (ya publicadas)
└── skill-videos/             la skill (en GitHub va enlazada en ~/.claude/skills/skill-videos)
    ├── SKILL.md              los 6 pasos. NO tocar el estilo
    ├── repasar.sh            mide el vídeo acabado
    ├── plantilla/            index.html, escena.js, subtitulos.mjs, motor/estilo3d.js
    ├── referencias/          fotogramas de otro creador: solo para mirar, NO se publican
    └── automatizacion/
        ├── dia.sh            el día: genera el vídeo y, si salió bien, lo sube
        ├── generar.sh        UN vídeo: carpeta + encargo + claude -p (con permisos limitados)
        ├── prompt.md         el encargo que recibe Claude
        ├── voz.sh            voz.wav + transcript.json (Gemini)
        ├── portada.sh        portada.jpg 1080×1920 (vertical) sacada del vídeo, con el texto arriba
        ├── cuando.mjs        a qué hora sale el vídeo (con cambios de hora)
        ├── horario.json      la tabla de días y horas
        ├── subir.mjs         sube a YouTube, programado
        ├── autorizar.mjs     saca el permiso de YouTube (una vez por canal)
        ├── windows/instalar-skill.ps1   solo para probar la skill en el PC, no hace falta
        └── canales/
            ├── curiosidades-animadas.md            el brief del canal
            ├── curiosidades-animadas-historial.md  la memoria del canal (la buena está en GitHub)
            └── curiosidades-animadas-programados.json  lo ya subido (la buena está en GitHub)
```

**Cómo encaja:**

```
GitHub Actions, 4:30 Madrid → video-del-dia.yml
 └── dia.sh
      ├── generar.sh "1-publicar" → claude -p (Sonnet) → los 6 pasos de la skill
      │     ├── voz.sh      → assets/voz.wav + assets/transcript.json
      │     ├── subtitulos.mjs, check, render → video.mp4
      │     ├── portada.sh  → portada.jpg
      │     └── resumen.json + una línea en el historial
      └── (solo si generar.sh salió bien) subir.mjs → cuando.mjs → YouTube, programado
```

---

## 4. Lo que hay en GitHub (y lo que queda en Modal)

- **Repo público** `curiosidadesanimadas7-dot/curiosidades-animadas`. En el PC se sube como esa
  cuenta (la URL del remoto lleva el usuario delante porque el PC tiene otra cuenta de GitHub guardada).
- **5 secretos** (Settings → Secrets and variables → Actions): `CLAUDE_CODE_OAUTH_TOKEN`,
  `GEMINI_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`. **Los pone Rubén**;
  nunca se pegan claves en el chat.
- **El ordenador:** `ubuntu-latest`, 4 núcleos y 16 GB. Tope de 350 min (GitHub corta a las 6 h).
  Se espera ~2,5-3 h por vídeo (en Modal con 8 núcleos eran ~87 min). **Sin medir todavía.**
- **Cada día:** el commit «Historial: vídeo del …» y un artefacto `video-…` con el vídeo, la portada,
  `claude.log` y `logs/dia-….txt` (se borra a los 7 días).
- **Ojo:** si el repo pasa 60 días sin commits, GitHub apaga el reloj. Con el commit diario no pasa.
- **Modal:** app `curiosidades-animadas` **parada** (`modal app stop`). El volumen `curiosidades-datos`
  y el secreto siguen ahí. Para volver: `python -m modal deploy modal/curiosidades.py` (y desactivar el
  workflow de GitHub para que no salgan dos vídeos).

### Comandos (desde la carpeta `skill-videos-github/`)

```powershell
git add -A; git commit -m "lo que sea"; git push    # después de CUALQUIER cambio en la skill
git pull                                             # traer el historial que apunta GitHub cada día
```

Lanzar un vídeo a mano: pestaña **Actions → Vídeo del día → Run workflow** (se sube de verdad).

> **Importante:** haz `git pull` antes de cambiar nada: GitHub hace un commit cada día.

---

## 5. Probado de verdad

- **25/11, prueba completa en Modal:** de 18:43 a 20:10 (~87 min). Salió «Tus dedos no se arrugan
  por el agua: lo hace tu cerebro», 60,6 s, 1080×1920 a 60 fps. `check` y `repasar.sh` sin errores,
  subtítulos sin comas y portada bien. Subido y programado: https://youtu.be/pBlZFNCCskY.
- **Coste en Modal:** ~0,75 $ por vídeo (~22 $/mes). En GitHub, repo público: 0 $.
- Lo de siempre: la hora de salida con los cambios de hora, el permiso de YouTube (solo
  `youtube.upload`) y que los hashtags se validen.

**Sin probar todavía:** todo lo de GitHub Actions. Se verá el 26/11.

---

## 6. Fallos ya encontrados y arreglados (no los repitas)

1. **El Claude que trabaja solo no podía lanzar comandos** («requires approval»). `generar.sh` le
   da una lista cerrada (`--allowedTools`: bash, npx hyperframes, node, ffmpeg…) y `--add-dir`.
2. **Se acabó el límite del Pro con Opus** y `dia.sh` subió un vídeo sin terminar (`k3g3Q1TutkY`).
   Ahora solo se sube si `generar.sh` termina bien, y se usa Sonnet.
3. **El token de Claude se cortaba al copiarlo** de la terminal (se partía en dos líneas). Tiene
   108 caracteres.
4. **whisper no compilaba en Modal:** faltaban `cmake` y `build-essential`. Ahora el calentamiento
   de whisper es obligatorio al construir la imagen: si falla, se para.
5. **Los subtítulos salían vacíos sin dar error.** `voz.sh` localiza el CLI y, si no hay palabras,
   transcribe aparte.
6. **La portada salía achatada:** el recorte se calcula sobre el ancho (`iw*9/16`).
7. **`set -e` matando scripts en silencio.** Usar `|| true` o `if`.
8. **El token de YouTube guardado con el prefijo pegado** (`YT_REFRESH_TOKEN=1//...`) daba
   `invalid_grant`. Tiene que empezar por `1//`.
9. **El día terminaba con código 0 aunque fallara.** Ahora propaga el error, y Modal lo marca como
   fallido.
10. **Claude no podía escribir el historial en Modal**, porque `canales/` es un enlace al volumen
    y `--add-dir` solo daba la ruta del enlace. Arreglado con `CANALES_REAL` (`pwd -P`). La línea
    del 25/11 se añadió a mano.

---

## 7. Lo que no se toca

- **`motor/estilo3d.js` y la plantilla.** Solo `escena.js` y las zonas marcadas de `index.html`.
- **Los avisos normales de `npx hyperframes check`:** `outside_safe_zone` y `line_unread` en `.sub`,
  `contrast_aa_failure` en `.clave`, `canvas_content_at_edge`, `timeline_track_too_dense` y
  `KHR_parallel_shader_compile`. No son errores.
- **Los fotogramas de `referencias/`.** Son de otro creador: solo para mirar el estilo.
- **Rubén prefiere que le pregunten** antes de improvisar un arreglo, sobre todo si implica
  instalar algo grande o gastar dinero.

---

## 8. Datos del canal

- **Canal:** Curiosidades Animadas. Curiosidades de todo tipo para gente de 14 a 25 años.
- **GitHub:** `curiosidadesanimadas7-dot` (solo para las dos páginas de la app de Google).
- **App de Google:** «Subida Curiosidades», publicada, con las páginas en
  `https://curiosidadesanimadas7-dot.github.io/`.
- **Horario** (`horario.json`, hora de Madrid). Se usa la mejor; la segunda solo si la mejor ya
  pasó:

  | | Mejor | Segunda |
  |---|---|---|
  | Lunes | 18:00 | 21:00 |
  | Martes | 18:00 | 21:30 |
  | Miércoles | 17:30 | 21:00 |
  | Jueves | 18:00 | 21:30 |
  | Viernes | 16:00 | 19:30 |
  | Sábado | 17:00 | 11:30 |
  | Domingo | 18:30 | 12:00 |

---

## 9. Lo que queda

0. **27/11:** el vídeo de los vapers de sabores (tema fijado por Rubén, con datos comprobados el 26/11
   en `canales/curiosidades-animadas-idea.md`). Primer vídeo con temas nuevos, WebSearch y «viaje
   dentro»: mirar que el guion engancha y que la animación explica.
1. **26/11 por la mañana:** primer día en GitHub, **sin prueba previa** (decisión de Rubén). Mirar en
   Actions si salió, cuánto tardó, si subió el vídeo y si el commit del historial está. Si falla,
   el registro está en el artefacto.
2. Rubén: revisar o quitar en YouTube Studio el vídeo subido sin revisar, `k3g3Q1TutkY`.
3. **Segundo canal** (vídeos largos de 10-15 min con imágenes fijas): todo en `NUEVO-CANAL.md`. Se
   hace en otra conversación y no toca nada de este canal.
