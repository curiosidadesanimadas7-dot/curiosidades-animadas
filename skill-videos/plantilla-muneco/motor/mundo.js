// MOTOR «muñeco»: mundo 3D con muñecos planos de contorno negro y cámara que viaja. Todo depende solo de t.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js";
import { crearMuneco } from "./personaje.js";
import { herramientas, LUGARES } from "./lugares.js";
import { crearLuz } from "./luz.js";

// Planos de cámara: [dónde se pone respecto al objetivo, altura a la que mira, ángulo]
const PLANOS = {
  detalle: [[0.3, 0.4, 2.8], 0, 42], cara: [[0.2, 0.3, 4.6], 2.1, 42], medio: [[0.5, 0.8, 7], 1.8, 45], general: [[1, 2, 11], 1.9, 50],
  lejos: [[2, 5, 18], 2, 52], aereo: [[9, 17, 24], 1.5, 54], muyLejos: [[14, 28, 46], 2, 52], bajo: [[1.8, -1.1, 6], 2.4, 52], lateral: [[4.6, 1, 4.6], 1.8, 46],
};
const enTramo = (pista, t, def) => { let v = def; for (const [ti, x] of pista || []) if (t >= ti) v = x; return v; };
const sm = (k) => k * k * (3 - 2 * k), clamp = (k) => Math.min(1, Math.max(0, k));

export function crearMundo(cont) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(1080, 1920);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; cont.appendChild(r.domElement);
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1080 / 1920, .1, 400);
  const animaciones = [], H = herramientas(animaciones);
  const munecos = [], lugares = [], tomas = []; let clavesLuz = [[0, "dia"]], pintaLuz = null;
  // cielo (estrellas, luna y sol) que acompaña a la cámara
  const cielo = new THREE.Group(); escena.add(cielo);
  const noche = new THREE.Group(); cielo.add(noche); const hn = H(noche);
  let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) hn.bola(.14, "#ffffff", (azar() - .5) * 150, 10 + azar() * 75, -130, { luz: 1, sin: 1 });
  hn.bola(3.4, "#fff3c0", -22, 40, -128, { luz: 1, sin: 1 });
  const sol = H(cielo).bola(5, "#ffe08a", 24, 34, -135, { luz: 1, sin: 1 });

  const mundo = {
    escena, THREE,
    /** Un lugar de la biblioteca, con { centro, caja, cilindro, bola, cono, cartel, animar } para añadirle objetos (coordenadas locales). */
    lugar(nombre, opciones = {}) {
      if (!LUGARES[nombre]) throw new Error(`No hay lugar «${nombre}». Hay: ${Object.keys(LUGARES).join(", ")}.`);
      const g = new THREE.Group(); g.position.set(lugares.length * 500, 0, 0); escena.add(g);
      const h = H(g); LUGARES[nombre](h, opciones); h.centro = [g.position.x, 0, 0]; h.nombre = nombre; lugares.push(h); return h;
    },
    /** Un muñeco (opciones en ESTILO.md). Pistas: lugar, visible, camino, caras, poses, habla. */
    muneco(opciones = {}) {
      const m = crearMuneco(opciones); escena.add(m.grupo);
      const p = { ...m, lugar: null, visible: null, camino: [[0, 0, 0]], caras: [], poses: [], habla: [] }; munecos.push(p); return p;
    },
    camara(lista) { tomas.push(...lista); tomas.sort((a, b) => a.t - b.t); },
    luz(claves) { clavesLuz = claves; },
    animar(fn) { animaciones.push(fn); },
    async listo() {
      // cada momento se mantiene hasta el siguiente y cambia en 0,4 s
      const pasos = []; clavesLuz.forEach(([t, m], i) => { if (i) pasos.push([Math.max(0, t - .4), clavesLuz[i - 1][1]]); pasos.push([t, m]); });
      pintaLuz = crearLuz(escena, pasos); mundo.render(0);
    },
    render(t) {
      if (!pintaLuz) return;
      for (const p of munecos) {
        const lugar = p.lugar || lugares[0], c = lugar ? lugar.centro : [0, 0, 0];
        p.grupo.visible = !p.visible || p.visible.some(([a, b]) => t >= a && t < b);
        let [, x, z, y = 0] = p.camino[0], anda = 0;
        for (let i = 0; i < p.camino.length - 1; i++) {
          const [a, xa, za, ya = 0] = p.camino[i], [b, xb, zb, yb = 0] = p.camino[i + 1];
          if (t >= a) { const k = sm(clamp((t - a) / Math.max(.01, b - a))); x = xa + (xb - xa) * k; z = za + (zb - za) * k; y = ya + (yb - ya) * k; anda = t < b && Math.hypot(xb - xa, zb - za) > .1 ? 1 : 0; }
        }
        p.grupo.position.set(c[0] + x, y, c[2] + z);
        if (p.grupo.visible) p.dibuja(t, { cara: enTramo(p.caras, t, "feliz"), pose: enTramo(p.poses, t, "abajo"), habla: p.habla.some(([a, b]) => t >= a && t < b) ? 1 : 0, anda });
      }
      for (const f of animaciones) f(t);
      let i = 0; while (i < tomas.length - 1 && t >= tomas[i + 1].t) i++;
      const q = tomas[i] || { t: 0, de: "general", a: "medio" }, fin = tomas[i + 1] ? tomas[i + 1].t : q.t + 3;
      const c = (q.lugar || lugares[0]).centro;
      let obj;
      if (!q.sobre) obj = [c[0], 0, c[2]]; else if (q.sobre.grupo) obj = [q.sobre.grupo.position.x, q.sobre.grupo.position.y, q.sobre.grupo.position.z]; else obj = [c[0] + q.sobre[0], q.sobre[1], c[2] + q.sobre[2]];
      const punto = (n) => { const [off, alto, fov] = PLANOS[n] || PLANOS.medio; const my = obj[1] + alto; return { pos: [obj[0] + off[0], Math.max(.6, my + off[1]), obj[2] + off[2]], mira: [obj[0], my, obj[2]], fov }; };
      const de = q.de || "general", a = q.a || de, A = punto(de), B = punto(a);
      const u = clamp((t - q.t) / Math.max(.3, fin - q.t)), k = .5 * u + .5 * sm(u), mez = (x1, x2) => x1.map((v, j) => v + (x2[j] - v) * k);
      const pos = mez(A.pos, B.pos), mira = mez(A.mira, B.mira);
      if (a === de) pos[2] -= k * .6;
      const tiembla = q.tiembla ? .22 : 0;
      cam.position.set(pos[0] + Math.sin(t * 47) * tiembla, pos[1] + Math.cos(t * 39) * tiembla, pos[2]); cam.fov = A.fov + (B.fov - A.fov) * k; cam.updateProjectionMatrix(); cam.lookAt(...mira);
      pintaLuz(t, c);
      const m = enTramo(clavesLuz, t, clavesLuz[0][1]);
      cielo.position.set(cam.position.x, 0, cam.position.z); noche.visible = m === "noche" || m === "espacio"; sol.visible = m === "dia" || m === "tarde"; sol.position.y = m === "tarde" ? 12 : 34;
      for (const p of munecos) p.mirarA(cam);
      r.render(escena, cam);
    },
  };
  return mundo;
}
