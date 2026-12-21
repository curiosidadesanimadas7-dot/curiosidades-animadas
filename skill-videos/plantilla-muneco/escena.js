// escena.js · Lo que pasa en ESTE vídeo: lugares, muñecos, luz y cámara. Es el único archivo de código que cambias
// (además de las zonas marcadas de index.html). Los segundos salen de assets/transcript.json. Lee ESTILO.md.
// Ejemplo: «Este preso dejó una cabeza falsa en su cama…» (10 s).
import { crearMundo } from "./motor/mundo.js";

export async function crearEscena(cont) {
  const mundo = crearMundo(cont);

  // ── Lugares (cada parte de la historia, el suyo) ──
  const celda = mundo.lugar("celda");
  const isla = mundo.lugar("isla");
  const mar = mundo.lugar("mar");
  // objetos propios (coordenadas del lugar): la cabeza falsa sobre la almohada y la balsa
  celda.bola(.42, "#e9bd94", -2.5, 1.25, -2.5);
  celda.caja(.16, .04, .02, "#1c1420", -2.66, 1.28, -2.07); celda.caja(.16, .04, .02, "#1c1420", -2.34, 1.28, -2.07);
  for (const z of [-.6, 0, .6]) mar.cilindro(.33, .33, 3, "#6b7a4a", 0, -.45, z, { rz: Math.PI / 2 });

  // ── Muñecos ──
  const preso = mundo.muneco({ ropa: "#6f8fb0", pelo: "#3a2a22" });
  preso.lugar = celda; preso.camino = [[0, 1, 0]]; preso.caras = [[0, "pillo"]]; preso.poses = [[0, "senalar"], [2, "caderas"]];
  const huido = mundo.muneco({ ropa: "#6f8fb0", pelo: "#3a2a22" });
  huido.lugar = mar; huido.camino = [[0, 0, 0, -.1]]; huido.poses = [[0, "saludo"]];

  // ── Luz y cámara ──
  mundo.luz([[0, "noche"], [6.5, "tarde"]]);
  mundo.camara([
    { t: 0, lugar: celda, de: "detalle", a: "general", sobre: [-2.5, 1.25, -2.5] },
    { t: 2.6, lugar: celda, de: "medio", a: "cara", sobre: preso },
    { t: 4, lugar: isla, de: "muyLejos", a: "lejos", sobre: [0, 4, -20] },
    { t: 6.5, lugar: mar, de: "medio", a: "aereo", sobre: huido },
  ]);
  await mundo.listo();
  return mundo;
}
