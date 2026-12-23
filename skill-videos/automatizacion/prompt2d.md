# Encargo: el vídeo de hoy para `{{CANAL}}` ({{DIA}} {{FECHA}})

**Hoy es {{DIA}}. Pilar de hoy: `{{PILAR}}`** (mira «Los 3 pilares» en el brief del canal; si el brief no tiene pilares, ignóralo). Lo primero: busca con WebSearch si en las últimas 48 h ha pasado algo TOCHO (mira
el brief). Si lo hay, ese es el vídeo. Si no, el tema sale de la semana temática del brief. Un tema
fijado por Rubén manda sobre los dos.

Haz un vídeo entero, de principio a fin, con la skill **`videos-historia-ilustrada`** (está en
`~/.claude/skills/skill-videos/SKILL2D.md`). Léela antes de empezar y sigue sus 6 pasos **en orden**.
Para escribir el vídeo con HyperFrames, usa además la skill **`hyperframes`**. Donde las dos digan
cosas distintas, manda `videos-historia-ilustrada` (su apartado «Lo que manda esta skill»).

## Dónde estás

Ya estás **dentro de la carpeta del proyecto**. Está hecha con
`hyperframes init --resolution portrait` y la plantilla de la skill ya está copiada encima:
tienes `index.html`, `escena.js`, `subtitulos.mjs` y `motor/`. **No vuelvas a crear el proyecto.**
Todos los comandos se lanzan desde aquí.

## La voz: esto cambia el paso 2 de la skill

La skill dice de generar la voz con `npx hyperframes tts --voice ef_dora`. **Aquí no.** La voz la
pone un script, que además deja hecha la transcripción:

```sh
bash ~/.claude/skills/skill-videos/automatizacion/voz.sh
```

Lo lanzas desde dentro de la carpeta del vídeo, con `guion.txt` ya escrito. Te deja los dos
archivos de una vez: `assets/voz.wav` y `assets/transcript.json`. **No ejecutes `hyperframes
transcribe` después:** el motor de audio ya transcribe al generar, y volver a hacerlo es una pasada
de whisper tirada a la basura.

### El guion es MÁS CORTO que el que dice la skill

La skill pide **140-165 palabras** porque está calculada para la voz local `ef_dora`, que va a 3,4
palabras por segundo. **Esta voz no.** Medido en vídeos reales (24/11), Gemini con la dirección de
documental va **entre 2,75 y 3,1 palabras por segundo**: las pausas entre frases, que son las que
hacen que suene a documental y no a robot, se comen segundos.

Así que para este canal el guion es de **85 a 100 palabras** (vídeos de ~32 s desde el 15/12: la gente se quedaba unos 21 s de 48). Con 110 se queda corto y con 155
pasa de 50; las dos cosas obligan a rehacer la voz, que a las 4:30 de la mañana es tiempo tirado.

Si aun así el script avisa de que la voz no dura entre 24 y 40 segundos, ajusta el guion y vuelve a
lanzarlo, igual que dice el paso 2 de la skill.

Dos cosas del guion, por cómo funciona esta voz:

- **`guion.txt` es solo lo que se dice, literal.** El modelo lee ese texto tal cual, así que no metas
  acotaciones, ni etiquetas tipo `<pausa>`, ni paréntesis con instrucciones: se leerían en voz alta o
  romperían el cuadre de los subtítulos. La interpretación va aparte, en el script.
- **Pocas comas.** Cada coma es una pausa en la voz: pon solo las que haría alguien contándolo en
  voz alta. Si una frase pide tres comas, pártela en dos frases.
- **Lee `assets/transcript.json` cuando esté.** Si una palabra sale cambiada, es que la voz la dice
  mal: escríbela en el guion como suena y vuelve a lanzar `voz.sh`.

## Nadie está mirando

Esto lo ha disparado un reloj a las 4:30 de la mañana, así que **no preguntes nada y no te pares a
esperar respuesta**. Para buscar noticias y comprobar datos tienes **WebSearch** y **WebFetch** (mira el brief). Cuando dudes entre dos opciones razonables, elige la que mejor cumpla la skill
y sigue. Si algo se rompe de verdad, arréglalo e inténtalo otra vez; si después de tres intentos
sigue roto, para y di claramente en el último mensaje qué ha fallado.

## Reglas que no se negocian

- **El estilo no se toca.** `motor/estilo2d.js` se queda como está. Solo cambias `escena.js` y las
  zonas marcadas de `index.html`.
- **Nada de `Math.random()` ni de la hora del reloj** en el código del vídeo.
- **1080×1920 a 60 fps**, y la voz entre 24 y 40 segundos (~28 s; manda el apartado RETENCIÓN, salvo la regla del final de abajo).
- **Ninguna coma en pantalla.** Los subtítulos se escriben SIEMPRE con `node subtitulos.mjs`, nunca
  a mano: ya quita las comas solo. Y las palabras clave (`.clave`) tampoco llevan comas.
- Los avisos de `npx hyperframes check` que la skill llama normales (`outside_safe_zone` y
  `line_unread` en `.sub`, `contrast_aa_failure` en `.clave`, `canvas_content_at_edge`,
  `timeline_track_too_dense`, `KHR_parallel_shader_compile`, y `font_face_local_only` de la fuente "Emoji") **se dejan tal cual**: no son errores.
- **Mira los fotogramas** de `~/.claude/skills/skill-videos/referencias/fotogramas/` antes de montar,
  para tener el estilo en la cabeza. No copies sus personajes, sus historias ni sus planos, y no los
  uses en el vídeo.
- **El tema sale del brief del canal** que viene más abajo, y **no puede repetir** ninguno de los
  temas del historial.

## El montaje que retiene (cambio del 27/11)

Lo detalla la skill en los pasos 3 y 4; lo importante, resumido:
- **16-24 planos en ~32 s, ninguno quieto.** Acercarse, barrido, meterse dentro o plano aéreo.
- **Cuando la voz nombra un objeto, una cifra o un sitio → plano de ese objeto SIN personajes.**
- **Exageraciones visuales** que refuerzan lo que se dice (el suelo que se agrieta, el gigante tejiendo).
- **Todo de colores vivos y lo importante en un color chillón**; rayos de luz si hay ventanas.
- **Efectos de sonido** con `sfx.json` + `node sfx.mjs`: whoosh en los cortes, golpe en los impactos,
  pop en lo que aparece, tictac en las esperas. Por debajo de la voz.
- En `plan.md`, la columna **Tipo** (CON PERSONAJES / SOLO OBJETO) y la columna **Sonido**.
- **Señales, iconos, flechas, cifras y gráficos van en 2D como pegatina** (capa `.pegatina`), no
  hechos a mano en la escena. Lo que hay que leer, entero en pantalla **también al final del acercamiento**.
- **Estilo 2D: lee `ESTILO2D.md` entero.** Muñecos vestidos (`mundo.personaje({ traje, sombrero, bigote })`), decorados de la
  biblioteca o dibujados por ti con SVG (`mundo.dibujar`), atrezo con texto (`mundo.atrezo`, `await mundo.mapa`), un corte cada 1-2 s,
  mínimo 3 lugares distintos por vídeo, primeros planos de caras, `pj.habla` en quien habla. Comprueba los fotogramas: si el texto
  no se lee, el decorado está vacío o algo queda cortado, arréglalo.
- **Todo se tiene que reconocer en 1 segundo sin sonido.** Nada de bultos y bolas genéricas: emoji
  como pegatina si existe, forma característica dibujada, y **etiqueta 2D** («PIEL», «BACTERIA»)
  en todo lo microscópico o abstracto. Las etiquetas, enteras dentro de la pantalla.
- **Revisa dos snapshots por plano (al empezar y justo antes del corte)** buscando cosas cortadas,
  tapadas, que se atraviesan o que flotan. Arréglalo antes del render.

## ⚠️ RETENCIÓN: LOS PRIMEROS 3 SEGUNDOS (19/12; MANDA sobre cualquier otra regla que diga lo contrario)
La gente desliza al principio. Los vídeos del 19/12 fallaban así: una chica SONRIENDO en una silla entre nubes mientras se contaba un accidente de avión; un hombre pequeño mirando basura, sin texto, 3 s el mismo plano; la primera frase sin nada en juego.
- **Fotograma 0 = el peor momento de la historia, ya pasando** (cayendo, el dinero a la basura, el vaso en la boca), ENORME y centrado, con **la cara acorde** (miedo, asco, horror; NUNCA sonriente en una tragedia) y movimiento desde el primer fotograma (la cosa cae, tiembla, explota).
- **Texto gigante en el segundo 0,00** (`.clave` con `data-start="0"`): 2-5 palabras con lo que está en juego y la cifra («TIRÓ 600 MILLONES», «CAE 3.000 METROS»).
- **La primera frase dice lo que está en juego, con la cifra, en 8 palabras o menos** («Este hombre tiró 600 millones a la basura.»). No empieces por «Un hombre mira…», «Una chica de…» ni por nombres, fechas o lugares. El final (cómo acaba) sigue guardado.
- **Del 0 al 5 s, un plano nuevo cada 1-1,5 s** (otro encuadre, golpe de zoom, objeto que entra).
- **Sin biografía ni trámites:** prohibido dedicar frases a presentar a la persona («se llama…, es informático en…»), permisos, ayuntamientos, sentencias o listas de fechas. Como mucho UNA fecha; el nombre del protagonista se dice una vez, pasado el gancho. Cada frase es un peligro, una pérdida o una sorpresa.
- **Sin planos de relleno:** nada de calendarios, mapas, pizarras o laboratorios quietos como plano propio; si hace falta el dato, ponlo encima de la acción.
- **Corto: 25-30 s** (guion de unas 70-80 palabras). Mejor corto e intenso que completo.
- **Excepción (23/12, Rubén): el final cuenta la resolución.** Si la historia es un peligro, un rescate o un misterio, la última parte dice **cómo se resolvió** (qué hicieron y que funcionó: «pusieron el filtro y pudieron volver a respirar»), aunque el vídeo llegue a **40 s** (guion de hasta ~115 palabras, voz hasta 40 s). Un buen vídeo de 38 s es mejor que uno de 28 con el final cortado. Antes de alargar el final, quita datos del medio; nunca dejes al espectador sin saber cómo acabó.

## Que no parezca hecho por una IA (20/12, Rubén)
- **Guion como lo contaría una persona a un amigo:** frases de largo distinto, alguna reacción u opinión propia («y aquí viene lo absurdo», «yo me habría ido a casa»), una broma. **Prohibidas las muletillas:** «Nadie sabe…», «Hasta que…», «Y entonces…», «Lo que pasó después…», «Esto cambió todo», y las tres frases seguidas con la misma forma.
- **Fotos reales (obligatorio si la historia es real):** busca 2-3 con `node {{AUTO}}/fotos.mjs "James Howells" 2` (desde la carpeta del vídeo; la persona, el lugar o el objeto, mejor en inglés). **Mira cada foto y lee su título antes de usarla**: tiene que ser de verdad esa persona, lugar u objeto y de esa época. Ojo con los homónimos (hay un Newport en EE. UU. y otro en Gales) y con fotos de grupo. Si el título no lo dice claro, **no la pongas**: una foto equivocada es peor que ninguna. Ponlas con el bloque `.foto` de `index.html`, con un pie corto y cierto. Los créditos se añaden solos. Nunca pongas fotos de otra persona ni imágenes de internet que no salgan de este script. Nada de fotos en el fotograma 0 salvo que sea impactante y clara.

## Que lo entienda CUALQUIERA (20/12, Rubén: «hay cosas que ni yo entiendo, y sé cómo funciona una cafetera»)
Escribe y dibuja para alguien de 12 años que no sabe nada del tema. **Manda sobre la brevedad:** explica UNA sola cosa y explícala entera; si no cabe, quita datos, no pasos.
- **Cadena sin saltos:** pasa esto → por eso pasa esto → y por eso esto. Cada frase sale de la anterior; nunca des por sabido un paso.
- **Cero palabras técnicas** (presión, extracción, condensación, algoritmo…). Si no hay más remedio, explícala en la misma frase con una comparación de casa («el vapor empuja, como cuando tapas una olla y la tapa salta»).
- **Nombra las piezas igual siempre** y que se vean: rótulo corto sobre cada pieza la primera vez, y una flecha que enseñe hacia dónde va el agua, el dinero o lo que sea. Lo que dice la voz es lo que se ve en ese momento, ni antes ni después.
- **Prueba antes de renderizar:** lee el guion como si no supieras nada del tema. Si en alguna frase puedes preguntar «¿y eso por qué?» o «¿el qué?», falta un paso o sobra una palabra. Escribe en `plan.md` esa comprobación frase por frase.

## El final se ENTIENDE y el protagonista tiene nombre (20/12, Rubén; MANDA sobre cualquier regla de bucle)
- **La última frase es completa y responde lo que prometió el principio.** PROHIBIDO dejarla a medias para enlazar con la primera («Yahoo no quería su app, quería…»): el que mira no se entera y siente que le han cortado. Si el final puede enlazar con el principio siendo una frase entera y clara, bien; si no, no hay bucle.
- **Di el nombre de la persona protagonista** una vez, con naturalidad, después del gancho («Se llama Nick y tiene 17 años»). Es parte de que la historia sea real; lo que sobra es la biografía, no el nombre.

## Contar como los que funcionan (21/12, Rubén; MANDA sobre lo anterior si chocan)
Siempre **curiosidades o historias reales**. Lo aprendido de los canales de dibujos con millones de visitas:
- **La primera frase es una acción rara y concreta de una persona real** («Este hombre aserró huecos en la vía cada 12 metros»), con la cifra si la hay. Nunca empieces por «tú», «¿Sabías…?» ni «cómo funciona…».
- **Protagonista contra alguien o algo:** quien se ríe, quien lo prohíbe, quien compite. Que se entienda qué se juega. Si el tema es «cómo funciona X», cuéntalo a través de la persona que lo sufrió o lo descubrió. No inventes rivales ni diálogos: tiene que ser verdad.
- **Cámara que viaja:** dentro de un mismo lugar, vuela de un punto a otro (sin `corte`) en vez de cortar siempre; alterna muy lejos (el sitio entero) y muy cerca (la cara o el objeto llenando la pantalla, dentro de los límites de zoom). El corte seco, sobre todo al cambiar de lugar.
- **La luz cuenta el tiempo:** si pasan horas o años, cambia cielo y luz (día, atardecer, noche) o el color del decorado.
- **Escenarios: un sitio distinto para cada parte de la historia, mínimo 4 por vídeo**, y el que de verdad toca (si pasa en una cárcel, se ve la cárcel; no un despacho).
- **Pegatinas 2D cuando haga falta** (cuando no hay decorado, modelo ni dibujo bueno de algo, o para señalar): capa `.pegatina` de `index.html`, dentro de `.peg-in`:
  `<div class="tarjeta"><span class="emo">💰</span><b>30 MILLONES</b></div>` (objeto con nombre), `<div class="globo">¡Estás loco!</div>` (lo que alguien dijo de verdad),
  `<div class="cifra">600 M$</div>`, `<div class="flecha" style="--giro: 40deg">➜</div>`. Nunca tapan caras ni los subtítulos, y como mucho dos a la vez.
- **Decorados 2D nuevos:** `salon`, `dormitorio`, `cocina`, `aula`, `fabrica`, `tienda`, `carcel`, `tribunal`, `puerto`, `desierto`, `bosque`, `nieve`, `mina`, `aeropuerto`, `estadio` (opciones en `ESTILO2D.md`).

## El principio y el final (lo que más cuenta en YouTube)

- **Fotograma 0:** ya se mueve y ya engancha. **La primera frase es una acción o situación rara que no se entiende (NO un dato, ni un saludo, ni la conclusión)** y deja una pregunta
  abierta. **La respuesta va en el último 10 %** del vídeo y hay **un giro cada 10-15 s** (mira «Duración y ritmo» del brief). Escribe primero la última frase y luego la primera. Antes de
  renderizar, mira el snapshot de los segundos 0 y 0,5: si no te pararías a mirarlo, cámbialo.
- **El final:** una frase completa que se entiende sola; el último plano se parece al
  primero, y el vídeo acaba como mucho 0,3 s después de la voz. Sin fundido a negro. Mira el
  snapshot del último segundo junto al del segundo 0: tienen que parecerse.
- La pregunta para comentar **no la dice la voz**: va en la descripción de `resumen.json`.

## El porqué se ENSEÑA, no se cuenta (cambio del 26/11)

Rubén: «si hablas de una gota de agua y explicas de qué está hecha, que el plano se meta en la gota y
lo explique visualmente». Cuando el vídeo explica **cómo funciona algo por dentro**, la cámara
**entra** en el objeto y se ve el mecanismo. Nada de un personaje quieto mientras la voz lo cuenta.

**Al menos un «viaje dentro» por vídeo** (si el tema lo permite), hecho así en `escena.js`:

1. **Fuera:** el objeto grande en el mundo normal (la gota, el vaper, el móvil, la piel…), con la
   cámara acercándose despacio (`empuje` 6-8).
2. **La zambullida (0,6-1 s):** un plano con `empuje` 18-25 que va directo al objeto hasta que
   llena la pantalla. Ajusta `pos` muy cerca de su superficie al final.
3. **El corte a lo pequeño:** en el instante en que el objeto llena la pantalla, `corte: 'fundido'`
   (o `mundo.destellos.push(t)`) a un **segundo decorado montado lejos** (por ejemplo en x = 400),
   del mismo color que el objeto: es «el interior». Así parece un único zoom continuo.
4. **Dentro:** el mecanismo con formas simples, grandes y de colores planos, con tinta
   (`mundo.pintura` + `mundo.marcar`): moléculas como bolas unidas por palos, iones con «+» y «−»,
   gotitas de vapor con puntitos dentro, engranajes, flechas que se mueven. **Lo que dice la voz se
   ve moviéndose en ese momento** (`mundo.animar`): si la voz dice «los iones llevan la corriente»,
   los iones viajan de un lado a otro justo ahí.
5. **Salir (opcional):** el camino inverso (alejarse rápido + fundido) para volver al personaje y su
   reacción.

Más trucos que explican sin palabras: cortar un objeto por la mitad para ver su interior, ponerlo
transparente o en rayos X (`mundo.pintura` con un color claro y piezas internas de color fuerte),
tamaños comparados (el personaje al lado de algo gigante), y flechas que siguen el recorrido.
**Antes de renderizar, mira los snapshots del viaje dentro:** que se entienda sin sonido.

## Cómo ir más rápido (aquí no hay tarjeta gráfica)

El render va con el procesador, así que cada fotograma cuesta. Para no gastar el doble:

- **No hagas el borrador a 30 fps.** Para comprobar cómo va, usa `npx hyperframes snapshot`
  (una imagen por plano) y, si hace falta, un render corto de un trozo (`--start … --end …`).
- Renderiza **una sola vez** el bueno: `npx hyperframes render --fps 60 -o video.mp4`.
- Antes de ese render, ten pasado `npx hyperframes check` sin errores: volver a renderizar entero
  por una tontería son horas perdidas.

## Qué tiene que quedar en la carpeta cuando acabes

| Archivo | Qué es |
|---|---|
| `guion.md` | El guion con sus notas y de dónde sale cada dato (85–100 palabras de voz) |
| `guion.txt` | Solo el texto que dice la voz, sin títulos ni tablas |
| `assets/voz.wav` | La voz (la pone `voz.sh`, mira abajo) |
| `assets/transcript.json` | El segundo de cada palabra (lo pone `voz.sh` también) |
| `plan.md` | La tabla del paso 3, con los segundos de la transcripción |
| `escena.js` e `index.html` | El vídeo montado |
| `sfx.json` | Los efectos de sonido (los mete `node sfx.mjs`) |
| `video.mp4` | **El vídeo, 1080×1920 a 60 fps, entre 30 y 37 s** |
| `portada.jpg` | La portada, 1080×1920 en vertical (mira abajo) |
| `resumen.json` | Lo que necesita YouTube (mira abajo). **Es un JSON, no un texto suelto:** lo lee un script |

Y una cosa más, la última: **añade una línea al final de `{{HISTORIAL}}`**, con este formato exacto,
para que el vídeo de mañana no repita el tema:

```
- {{FECHA}} — <el tema en pocas palabras> — <el título de resumen.json>
```

## Movimiento constante: que no parezcan imágenes (pedido de Rubén, 17/12)
Los vídeos parecían fotos con subtítulos. Desde ahora **siempre se mueve algo en pantalla**:
- Los personajes **gesticulan**: cambia `poses` (brazos) **en cada plano**, usa `habla` en quien habla y haz que **hagan algo** (señalar, coger un objeto, saltar, andar, sorprenderse), no que posen. El motor ya añade un balanceo suave de brazos y cabeza, pero no sustituye a esto.
- **El decorado también se mueve:** objetos que entran, caen o giran, atrezo que aparece con un bote, personajes que cruzan el plano, números que suben. **Ningún plano con todo quieto más de 1,5 s.**
- La cámara se acerca despacio dentro de cada plano (ya lo hace sola) y entre planos cambia el encuadre.

## Contador de cifras (pieza del catálogo de HyperFrames, desde el 17/12)

Cuando la voz diga una **cifra grande** (peso, dinero, años, porcentaje, distancia), puedes enseñarla como un **contador que sube** en vez de un rótulo
quieto. Está en `compositions/components/count-up.html`, ya con el estilo del canal (letra gorda amarilla con borde ciruela). Se monta dentro del
`#root` de `index.html`, justo debajo del `<canvas>`, así:

```html
<div id="cu1" class="clip" data-composition-id="count-up" data-composition-src="compositions/components/count-up.html"
     data-start="1.0" data-duration="3.5" data-track-index="6"
     data-variable-values='{"start":0,"end":250,"prefix":"","suffix":" t","exit":"fade"}'
     style="position:absolute;left:0;top:760px;width:1080px;height:420px;z-index:25"></div>
```

- `data-start`: el segundo en que la voz dice la cifra (0,05 s antes). `data-duration`: 2,5-4 s. `end`: la cifra final; `suffix`/`prefix`: la unidad (` t`, ` kg`, ` €`, `%`).
- **Un contador por idea y como mucho 2 por vídeo**; ponlo entre y = 330 y 1150 px, nunca sobre una cara, y no pongas a la vez una palabra clave con la misma cifra.
- Comprueba con `npx hyperframes check` y mira el `snapshot` en el segundo en que acaba de contar.

## La portada (la miniatura de YouTube, en vertical)

Después del render, saca la portada del propio vídeo:

```sh
GANCHO="¿Móvil en arroz?" CLAVE="NO FUNCIONA" SEGUNDO=12.4   bash ~/.claude/skills/skill-videos/automatizacion/portada.sh
```

Sale `portada.jpg` de **1080×1920** (vertical: así la enseña YouTube en los Shorts), con el
fotograma entero y el texto **grande arriba, por encima de la cabeza**: el gancho en blanco y la
clave en amarillo. Es lo que ve la gente en la pestaña Shorts del canal, en los estantes y en la
búsqueda, así que es lo que hace que alguien pulse.

- **`SEGUNDO`**: el fotograma más expresivo del vídeo: **una cara grande con una emoción clara**
  (sorpresa, miedo, risa) o el momento del golpe. **Ni el primer segundo, ni un plano sin
  personaje**, y mejor sin subtítulo en pantalla (busca un hueco entre frases). Si dudas, saca
  varios con `npx hyperframes snapshot` y elige el que más tire.
- **`GANCHO`**: 2-4 palabras en blanco que dan curiosidad («¿Móvil en arroz?», «Tus dedos»).
- **`CLAVE`**: 1-2 palabras en amarillo, en mayúsculas, que son el remate («NO FUNCIONA»).
- **Mira que el objeto o la cara salgan GRANDES** (que ocupen más de la mitad del ancho) y que el texto sea lo primero que se lea; si el plano es muy general, busca otro `SEGUNDO`.

**Mira la portada cuando esté** (es un `.jpg`, ábrelo): que el texto se lea en pequeño, que no tape
la cara y que haya una cara. Si algo falla, cambia `SEGUNDO` o el texto y repítela: cuesta un
segundo.

## `resumen.json`

De aquí salen el título, la descripción y los hashtags con los que se sube el vídeo. Lo lee un
script, así que la forma es exacta:

```json
{
  "titulo": "Tu tripa ruge porque NO tiene hambre: lo peor es comer",
  "descripcion": "Cada hora y media, con el estómago vacío, una ola de músculo barre lo que queda.\n¿A ti te suena en clase o en el cine?",
  "etiquetas": ["curiosidades", "cuerpo humano", "estómago"],
  "hashtags": ["#shorts", "#curiosidades", "#cuerpohumano", "#digestion"],
  "portada": { "gancho": "Tu tripa ruge", "clave": "LIMPIANDO", "segundo": 12.4 },
  "forma": "C",
  "pilar": "peligro"
}
```

- **`titulo`** (desde el 16/12, mira el apartado «Títulos y portadas» del brief): **una contradicción o un «lo peor que puedes hacer es…»,
  con un número concreto y UNA palabra en MAYÚSCULAS, y sin resolver la duda** (el título no cuenta la respuesta). Menos de 70
  caracteres si puede ser, nunca más de 100. Nada de «afirmación: explicación».
- **`descripcion`**: dos o tres líneas, **sin los hashtags** (los pega el script al final solita).
  Acaba con la pregunta que pide el brief, la que da ganas de comentar (la voz ya no la dice: el
  vídeo acaba en bucle).
- **`hashtags`**: las reglas del brief, y el script las comprueba y **se planta si no cuadran**: de 3
  a 5, en minúsculas, sin tildes ni eñes, con `#shorts` siempre, y ninguno de relleno.
- **`portada`**: lo mismo que le pasas a `portada.sh`, apuntado para poder repetirla.
- **`forma`**: `"A"`, `"B"` o `"C"`, la forma de contarlo que has usado (la usa la reseña de los domingos para ver cuál funciona).
- **`pilar`**: el pilar del vídeo (`peligro`, `dinero`, `espacio`, o `actualidad` si mandó una noticia tocha). Lo usa la reseña para ver qué pilar funciona.

Cuando termines, di en un párrafo corto: el tema, cuánto dura el vídeo, qué pone la portada y si
`check` y el repaso han salido limpios.
