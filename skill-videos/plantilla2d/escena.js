// escena.js · Lo que pasa en ESTE vídeo (estilo 2D plano). Mira ESTILO2D.md: ahí está todo lo que hay.
// Todos los tiempos salen de assets/transcript.json: cada cosa ocurre 0–0,1 s ANTES de que la voz la nombre.
import { crearMundo2d } from "./motor/estilo2d.js";

export async function crearEscena(cont) {
  const mundo = crearMundo2d(cont);

  // Lugares: cada decorado es visible entre `desde` y `hasta` (segundos).
  mundo.decorado("despacho", { desde: 0, hasta: 4 });
  mundo.decorado("calle", { desde: 4, hasta: 8 });

  // Personajes VESTIDOS, de cuerpo entero: pos = [x, y de los pies] en píxeles de una pantalla de 1080×1920.
  const espia = mundo.personaje({ traje: "americana", sombrero: "fedora", bigote: true, pos: [540, 1600], escala: 0.9 });
  espia.caras = [[0, "feliz"], [4, "sorpresa"]];
  espia.poses = [[0, "saludo"], [4, "abajo"]];

  // Cámara: x, y = el punto del decorado que queda en el centro; zoom 1 = decorado entero. `corte: true` salta.
  mundo.camara([
    { t: 0, x: 540, y: 1000, zoom: 1 },
    { t: 2, x: 540, y: 1250, zoom: 1.8, dur: 1.2 },
    { t: 4, x: 540, y: 1000, zoom: 1, corte: true },
  ]);

  await mundo.listo();
  return mundo;
}
