# Estilo «muñeco» (desde el 21/12: es el estilo del canal)

Mundo **3D** de colores planos con línea negra, **muñecos de cabeza redonda blanca** y contorno grueso, **cámara que viaja** y
**letras grandes de una palabra**. El motor está en `motor/` (no lo toques). Tú solo escribes `escena.js` (mira el ejemplo)
y las zonas marcadas de `index.html`. Todo depende solo de `t`: nada de `Math.random()` ni del reloj.

```js
import { crearMundo } from "./motor/mundo.js";
export async function crearEscena(cont) { const mundo = crearMundo(cont); /* lugares, muñecos, luz, cámara */ await mundo.listo(); return mundo; }
```

## Lugares: `const L = mundo.lugar(nombre, { texto })`
- Interiores (luz `"interior"`, o `"noche"` si es de noche): `celda`, `salon`, `dormitorio`, `cocina`, `aula`, `oficina`, `hospital`, `tienda`, `fabrica`, `banco`, `tribunal`.
- Exteriores: `calle`, `pueblo`, `bosque`, `nieve`, `desierto`, `playa`, `mar`, `puerto`, `isla` (edificio y faro en el mar), `espacio` (luz `"espacio"`).
- `texto` cambia el cartel del lugar (si lo tiene).
- **Mínimo 4 lugares por vídeo**, y el que de verdad toca. Se puede repetir un nombre (dos `calle` distintas).
- **Objetos propios (obligatorio: lo que la voz nombra se tiene que ver):** `L.caja(ancho, alto, fondo, color, x, y, z)`, `L.cilindro(r1, r2, alto, color, x, y, z)`,
  `L.bola(r, color, x, y, z)`, `L.cono(r, alto, color, x, y, z)`, `L.cartel(texto, x, y, z)`; opciones `{ rx, ry, rz, luz: 1 }`.
  Coordenadas del lugar: suelo y=0, muñecos en z≈0, fondo en z≈-3.5, lo importante entre x=-2.5 y 2.5. Devuelven la malla de three.js.
  Construye con varias piezas objetos reconocibles (un coche, una máquina, un cofre). Para moverlos: `mundo.animar((t) => { pieza.position.x = … })`.

## Muñecos: `const p = mundo.muneco({...})`
`ropa`, `rayas: true`, `corbata: "#color"`, `delantal: "#color"`, `pelo: "#color"`, `sombrero: "gorra" | "casco" | "chistera" | "cocinero" | "lana"` + `color`,
`bigote: true`, `barba: "#color"`, `gafas: true`, `alto` (3 normal, 2.2 niño).
- `p.lugar = L` (obligatorio), `p.camino = [[t, x, z, y], …]` (anda entre puntos), `p.visible = [[desde, hasta], …]`.
- `p.caras = [[t, "feliz"|"risa"|"serio"|"pillo"|"susto"|"enfado"|"triste"], …]`
- `p.poses = [[t, "abajo"|"saludo"|"arriba"|"senalar"|"pensar"|"caderas"], …]`, `p.habla = [[desde, hasta], …]`.
- **Grupos:** el encuadre es estrecho. Si hay 2 o 3 muñecos juntos, ponlos entre x=-1.3 y 1.3 y usa `general` (no `medio` ni `cara`, que los cortan).
- Los carteles, enteros en pantalla: en tomas cercanas ponlos cerca de x=0 o déjalos fuera del todo.
- El protagonista lleva el mismo aspecto en todo el vídeo (si sale en varios lugares, un muñeco por lugar con las mismas opciones).

## Cámara: `mundo.camara([{ t, lugar, de, a, sobre, tiembla }, …])`
Cada toma dura hasta la siguiente y **viaja** de `de` a `a`. Planos: `detalle` (un objeto llenando la pantalla), `cara`, `medio`, `general`, `lejos`, `aereo`, `muyLejos`, `bajo`, `lateral`.
`sobre`: un muñeco o un punto `[x, y, z]` del lugar (para `detalle`, el punto es el centro del objeto). `tiembla: true` en los golpes.
- 8 a 14 tomas por vídeo. Alterna muy lejos y muy cerca. `de` y `a` distintos casi siempre.
- La primera toma: `detalle` o `cara` del momento más fuerte, y alejarse.
- En interiores no uses `lejos`, `aereo` ni `muyLejos` (se ve el borde de la habitación).

## Luz: `mundo.luz([[t, momento], …])`
`"dia"`, `"tarde"`, `"noche"`, `"interior"`, `"espacio"`. Cámbiala para contar que pasa el tiempo.

## Pantalla
Las palabras de la voz salen solas abajo, de una en una (`node subtitulos.mjs`). Palabras clave (`.clave`) arriba. **La primera, con `data-start="0"`**: sale entera desde el primer fotograma. Pegatinas (`.pegatina`) como explica el encargo.
**Mira los fotogramas** (`npx hyperframes snapshot`) de cada toma, al empezar y antes del cambio: que se vea lo que se dice, que ningún muñeco salga cortado y que la cámara no atraviese nada.
