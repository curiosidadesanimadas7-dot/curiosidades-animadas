# Estilo 2D del canal (desde el 1/12/2026)

Los vídeos se dibujan en **2D plano con contorno oscuro**, como el vídeo de referencia de Rubén: muñecos vestidos de
cuerpo entero, decorados cargados de detalle, atrezos con texto legible (mapas, calendarios, periódicos, corcho), y una
cámara que salta de plano en plano. **Todo se hace con `motor/estilo2d.js`. No uses nada del motor 3D** (`mundo.casa`,
`mundo.modelo`, `mundo.escenario`… no existen aquí).

`escena.js` (mira el ejemplo que ya hay) es lo único que cambias, además de los textos de `index.html`. `crearEscena(cont)`
devuelve `mundo`; `index.html` llama a `mundo.render(t)` en cada fotograma. Todo es determinista (depende solo de `t`).

## Cómo se cuenta (lo que hace que se vea como la referencia)

- **Un corte cada 1–2 segundos.** Cambia de plano con cada frase o cada idea: una cámara nueva con `corte: true`, otro
  decorado, un atrezo (mapa, calendario, periódico) o un plano medio. Un vídeo de ~32 s lleva de 16 a 28 planos.
- **Cámara abierta y que se acerca poco a poco (pedido de Rubén, 17/12):** casi todos los planos son **generales o medios** (`zoom` 1 a 1.3) con los personajes **de cuerpo entero** y el decorado a la vista.
  Cada plano se acerca despacio solo (`empuje` por defecto 0.10 = un 10 % en 6 s; sube a 0.15 para dramatizar). **Prohibido el zoom por encima de 1.6**, salvo la «zambullida» dentro de un objeto.
  Un plano un poco más cerrado (zoom ≤ 1.5, que aún se vea el torso) como mucho 1 de cada 4. Nunca dos planos seguidos iguales: cambia el encuadre o los personajes.
- **Cambia de lugar con lo que se cuenta** (mínimo 3 lugares distintos por vídeo). Un decorado por lugar.
- **Un protagonista con aspecto propio y fijo** (mismo traje, sombrero y bigote en todo el vídeo) y secundarios con uniforme
  o traje según la época y el oficio.
- **Atrezo con texto** para lo importante: fechas con `calendario`, noticias con `periodico`, informes con `documento`,
  rótulos con `cartel`, lugares y movimientos con `await mundo.mapa(...)`, redes de personas con `corcho`.
- **Las caras cuentan la emoción:** cambia `caras` en cada plano (mira la lista de caras más abajo) y `poses` de brazos; el que
  habla lleva `habla`. Que se vea la cara entera y el cuerpo: nada de caras que llenan la pantalla.

## Los 1080×1920 de pantalla

El decorado mide **1500 px de ancho** (de x = −210 a 1290) por 1920 de alto. Con la cámara en `x: 540, y: 960, zoom: 1` se ve
la pantalla entera. Los pies de un personaje van a **y ≈ 1450–1650** (donde empieza el suelo: despacho 1330, calle 1270,
playa 1250, palacio 1250, embajada 1210, campo desde 720). Un personaje de `escala: 0.9` mide ≈ 450 px; su cabeza queda
en y ≈ pies − 340·escala. **Para un plano más cercano**: `x` = su x, `y` = y del pecho (pies − 250·escala), `zoom` 1.4 como máximo.

## Decorados (`mundo.decorado(nombre, { desde, hasta, ...opciones })`)

| Nombre | Qué es | Opciones |
|---|---|---|
| `despacho` | oficina con ventana, cuadro, corcho con mapa, mesa, archivadores, alfombra | `pared`, `madera`, `suelo` |
| `calle` | calle de ciudad de frente: fachadas con rótulos, tranvía, quiosco, farola | `rotulos`, `colores`, `toldos`, `quiosco`, `tranvia` |
| `playa` | playa de guerra al atardecer: barcos, erizos antitanque, alambrada | `cielo1`, `cielo2` |
| `palacio` | salón rojo con bandera, retrato, suelo de ajedrez y alfombra | `bandera: "uk"` |
| `embajada` | fachada de piedra con puerta y placa | `placa: "BRITISH EMBASSY"` |
| `campo` | hierba con costa, carros de combate y cañón | — |

Si hace falta otro lugar (laboratorio, cocina, espacio, nave, desierto…), **dibújalo tú**: `mundo.dibujar(svg, { desde, hasta })`
con formas planas (`<rect>`, `<path>`, `<circle>`, `<text>`), `stroke="#2a1d2a" stroke-width="4"`, colores planos y muchos
detalles pequeños (ventanas, cuadros, carteles, plantas, mesas con objetos). Un decorado pobre se nota enseguida.

## Atrezos (`mundo.atrezo(nombre, { desde, hasta, pos: [x, y], ...opciones })`)

- `calendario`: `mes` («JULIO»), `anio` («1942»), `tam`, `giro` — la hoja de fecha.
- `documento`: `lineas: ["INFORME Nº 7", "LIVERPOOL:"]`, `ancho`, `alto`, `giro`.
- `cartel`: `texto`, `ancho`, `alto`, `fondo`, `tinta`, `tam` — rótulo de tienda, placa.
- `periodico`: `cabecera`, `titular` (3–5 palabras), `sub`, `tam`, `giro`.
- `corcho`: `fotos`, `hilos`, `rotulo` — corcho con fotos «?» unidas por hilos rojos.
- Con `frente: true` va por delante de los personajes.

## Mapa (`await mundo.mapa({...})`, ANTES de `await mundo.listo()`)

```js
await mundo.mapa({ region: "europa", pos: [540, 960], ancho: 1000, alto: 1400, desde: 12, hasta: 15,
  ciudades: [{ n: "Londres", lon: -0.12, lat: 51.5 }, { n: "Madrid", lon: -3.7, lat: 40.4 }],
  resaltar: ["FRANCIA"],                     // países en naranja
  flechas: [{ de: [-3.7, 40.4], a: [-0.12, 51.5], t: 12.4, dur: 1.2, color: "#c9302c" }] }); // se dibujan solas
```
`region`: europa, mundo, espana, mediterraneo, norteamerica, sudamerica, asia, africa, oriente, atlantico (o `[[lon0,lat0],[lon1,lat1]]`).
Los países y los nombres (en español) vienen de datos reales; las ciudades y las flechas, con `lon`/`lat` reales.

## Personajes (`mundo.personaje({...})`)

- `traje`: americana, traje, gris, oficinista, soldado, militar, guardia, medico, obrero, vestido (+ `ropa`, `pantalon` para
  cambiar colores). `sombrero`: fedora, casco, quepis, osito, gorra, boina, copa, cocinero, pelo; `colorSombrero`;
  `bigote: true`; `gafas: true`; `escala`; `flip: true` (mira a la izquierda); `pos: [x, y]`.
- Pistas (segundos): `pj.caras = [[t, "feliz"], …]`, `pj.poses = [[t, "saludo"], …]` (abajo, sorpresa, arriba, saludo,
  senalar, pensar, llevar, celebrar, cruzados, caderas), `pj.camino = [[t, x, y], …]` (se desliza entre puntos),
  `pj.mirar = [[t, 1 | -1]]`, `pj.saltos = [t, …]`, `pj.visible = [[desde, hasta], …]` (si no, está siempre).
- **Caras (copiadas de la referencia):** `normal`, `feliz`, `risa`, `carcajada`, `sorpresa`, `susto`, `enfado`, `furioso` (dientes
  apretados), `duda`, `triste`, `guino`, `sereno` (ojos cerrados y sonrisa), `astuto` y `serio` (ojos entornados con párpado).
- **Hablar:** `pj.habla = [[desde, hasta], …]` en los tramos en que ese personaje habla o grita: abre y cierra la boca y mueve la
  cabeza. Ponlo en CADA plano en que alguien habla (los tiempos salen de `transcript.json`); en el resto está quieto con la boca cerrada.
- Parpadea y respira solo.

## Cámara (`mundo.camara([...])`)

`{ t, x, y, zoom, giro, corte, dur, empuje }`: sin `corte` se desliza desde el plano anterior (`dur` s); con `corte: true`
salta. `empuje` (0,03 por defecto) es el acercamiento lento dentro del plano.

## Ten en cuenta

- Tres lugares como mínimo, un corte cada 1–2 s, caras y poses distintas en cada plano.
- Nada de azar sin semilla (`azar(semilla)` del motor) ni de la hora del reloj.
- Todos los `await mundo.mapa(...)` van antes de `await mundo.listo()`.
- Mira siempre los fotogramas antes de dar un plano por bueno: ¿se lee el texto? ¿se ve a quién habla? ¿el decorado está lleno?


## Novedades del 17/12 (para parecerse a Ricks Clips)
- **Trajes con oficio:** `piloto` (chaqueta de cuero, cuello de borrego, pañuelo, parches), `comandante` (azul marino, charreteras, doble botonadura, banda dorada),
  `cubierta` (chaleco amarillo reflectante), `mecanico` (chaleco rojo reflectante), `cientifico` (bata con bolsillos, camisa y corbata).
- **Sombreros nuevos:** `casco-piloto` (azul con estrella y orejeras; `colorSombrero` cambia el color), `orejeras` (cascos de protección).
- **Rasgos de la cara:** `bigote: "manillar" | "cepillo" | true`, `colorBigote`, `patillas: "#color"`, `pecas: true`, y las caras nuevas `pillo` (párpado caído + sonrisa con dientes) y `orgulloso`.
- **Decorados nuevos:** `portaaviones` ({ matricula, nombre }: cubierta, torre, avión con morro de tiburón, cajas, conos) y `laboratorio` (pizarra, estantes, mesas con matraces, ventana de noche).
- **Cámara más abierta (pedido de Rubén, 17/12):** en cada vídeo, **al menos la mitad de los planos son generales** (`zoom` entre 1 y 1.3, personajes de cuerpo entero con `escala` ~1) y **ningún zoom pasa de 1.7**.
  Con zoom 1 el centro es `y: 960`: otro valor deja una banda negra abajo. Un plano de cara (zoom 1.5-1.7) como mucho cada 3-4 planos.
- **Más (17/12 tarde):** decorados `banco` (cámara acorazada, lingotes, billetes), `nave` (cabina con la Tierra y paneles) y `consulta` (hospital: camilla, monitor, cartel de la vista);
  trajes `astronauta` y `banquero`; sombrero `casco-astronauta` (visor transparente). Un decorado por pilar: peligro → `consulta`, dinero → `banco`, espacio → `nave`/`portaaviones`.
  Las caras tienen ojos más grandes y cejas más gruesas. Cabeza redonda (círculo) con orejas, un 16 % más pequeña; `cabello: "#color"` pone un peinado con flequillo si no hay sombrero.
- **Subtítulos y tamaño (18/12, fijado por código):** los subtítulos van ahora en y ≈ 1170–1246, por encima de las cabezas. El motor **limita** a cada personaje a `escala` ≤ 0.85 y pies en y ≥ 1740, así que da igual lo que pongas: no tapan el subtítulo. Para ver más grande a alguien, acerca la cámara (zoom ≤ 1,6), no subas su `escala`.
- **Movimiento constante (17/12):** el motor mueve solo los brazos y la cabeza un poco siempre, y más si el personaje `habla`. Aun así, **cambia `poses` en cada plano**, usa `habla` en quien habla, y pon siempre algo en movimiento en el decorado (atrezo que entra, cosas que se mueven, personajes que andan o saltan). Una imagen quieta más de 1,5 s no vale.

## Lugares nuevos (21/12)
`salon`, `dormitorio`, `cocina`, `aula` ({ pizarra }), `fabrica` ({ nombre }), `tienda` ({ nombre }), `carcel`, `tribunal`, `puerto` ({ nombre del barco }),
`desierto`, `bosque` ({ noche }), `nieve`, `mina`, `aeropuerto` ({ puerta }), `estadio` ({ marcador }). Usa el lugar que de verdad toca; mínimo 4 distintos por vídeo.
