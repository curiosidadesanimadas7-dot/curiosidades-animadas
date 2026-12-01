// estilo2d.js · el estilo 2D plano del canal (desde el 1/12): dibujo vectorial (SVG) con muñecos recortables,
// decorados cargados de detalle y cámara de zoom/desplazamiento. Es lo que dibuja; lo demás (voz, subtítulos,
// pegatinas, sonidos, subida) es igual que en el motor 3D.
//
//   const mundo = crearMundo2d(document.getElementById("mundo"));
//   mundo.decorado("despacho", { desde: 0, hasta: 6 });
//   const ed = mundo.personaje({ traje: "americana", sombrero: "fedora", bigote: true, pos: [540, 1500], escala: 1 });
//   ed.caras = [[0, "normal"], [2, "feliz"]];  ed.poses = [[0, "abajo"], [3, "saludo"]];
//   mundo.camara([{ t: 0, x: 540, y: 1100, zoom: 1 }, { t: 2, x: 540, y: 900, zoom: 1.6, dur: 1.2 }]);
//   mundo.render(t)  ← lo llama index.html en cada fotograma
//
// Todo es DETERMINISTA: lo que se ve depende solo de t (nada de azar sin semilla ni de la hora).

const NS = "http://www.w3.org/2000/svg";
export const ANCHO = 1080, ALTO = 1920;
const TINTA = "#2a1d2a";
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const suave = (u) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;
export function azar(semilla = 1) { let s = semilla >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function el(nombre, attrs = {}, hijos = "") {
  const e = document.createElementNS(NS, nombre);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (hijos) e.innerHTML = hijos;
  return e;
}
function svgDe(html) { const g = el("g"); g.innerHTML = html; return g; }
const oscuro = (hex, k) => {
  const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 - k))));
  return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
};
const claro = (hex, k) => oscuro(hex, -k);

// ───────────────────────────── trajes ─────────────────────────────
export const TRAJES = {
  americana:  { ropa: "#8a5a33", pantalon: "#6e4524", zapato: "#241812", camisa: "#f6f1e6", corbata: "#2f55b3", botones: true },
  traje:      { ropa: "#39486f", pantalon: "#2e3a58", zapato: "#1c1a22", camisa: "#f6f1e6", corbata: "#b33a3a", botones: true },
  gris:       { ropa: "#7d808c", pantalon: "#5e606c", zapato: "#1c1a22", camisa: "#f6f1e6", corbata: "#c14a3a", botones: true },
  oficinista: { ropa: "#e8e4da", pantalon: "#4a4660", zapato: "#241812", camisa: "#f6f1e6", corbata: "#b33a3a" },
  soldado:    { ropa: "#6b7a4a", pantalon: "#5c6a3e", zapato: "#2a2118", cinturon: "#4a3a24", bolsas: true, botones: true },
  militar:    { ropa: "#2f4a8a", pantalon: "#2b3f78", zapato: "#15141a", camisa: "#f6f1e6", corbata: "#202642", banda: "#c9a227", medallas: true, botones: true },
  guardia:    { ropa: "#c9302c", pantalon: "#1c1a22", zapato: "#111111", cinturon: "#e8e0c8", botones: true },
  medico:     { ropa: "#f4f6f8", pantalon: "#dfe6ee", zapato: "#e8ecf0", camisa: "#f4f6f8" },
  obrero:     { ropa: "#3d6fb3", pantalon: "#2f5688", zapato: "#2a1d18", cinturon: "#6b4a2a" },
  vestido:    { ropa: "#d9534f", pantalon: "#7a3d60", zapato: "#2a1d18" },
};

// ───────────────────────────── caras ─────────────────────────────
// ojos y boca dibujados en coordenadas de la cabeza (centro 0,0, radio 118)
const CARAS = {
  normal:   { ojos: "puntos", cejas: [0, 0], boca: "recta" },
  feliz:    { ojos: "arco", cejas: [-4, -4], boca: "risa" },
  risa:     { ojos: "arco", cejas: [-8, -8], boca: "grande" },
  sorpresa: { ojos: "grandes", cejas: [-14, -14], boca: "o" },
  enfado:   { ojos: "puntos", cejas: [16, 16], boca: "recta" },
  duda:     { ojos: "puntos", cejas: [-12, 6], boca: "torcida" },
  triste:   { ojos: "puntos", cejas: [-10, -10], boca: "triste" },
  susto:    { ojos: "grandes", cejas: [-10, -10], boca: "grande" },
  guino:    { ojos: "guino", cejas: [-6, 2], boca: "risa" },
  sereno:   { ojos: "cerrados", cejas: [0, 0], boca: "risa" },
};
export const NOMBRES_CARAS = Object.keys(CARAS);

function dibujarCara(nombre, parpadeo) {
  const c = CARAS[nombre] ?? CARAS.normal;
  let o = "";
  const ex = 42, ey = -8;
  const ojo = (x, k) => {
    if (parpadeo || c.ojos === "cerrados") return `<path d="M${x - 15} ${ey} Q${x} ${ey + 8} ${x + 15} ${ey}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
    if (c.ojos === "arco") return `<path d="M${x - 15} ${ey + 6} Q${x} ${ey - 14} ${x + 15} ${ey + 6}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
    if (c.ojos === "guino" && k > 0) return `<path d="M${x - 15} ${ey + 6} Q${x} ${ey - 14} ${x + 15} ${ey + 6}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
    if (c.ojos === "grandes") return `<ellipse cx="${x}" cy="${ey}" rx="17" ry="20" fill="#fff" stroke="${TINTA}" stroke-width="4"/><circle cx="${x}" cy="${ey + 1}" r="7" fill="${TINTA}"/>`;
    return `<ellipse cx="${x}" cy="${ey}" rx="10" ry="12" fill="${TINTA}"/><circle cx="${x + 3}" cy="${ey - 4}" r="3" fill="#fff"/>`;
  };
  o += ojo(-ex, -1) + ojo(ex, 1);
  const ceja = (x, a) => `<path d="M${x - 20} ${ey - 30 + a * 0.5} L${x + 20} ${ey - 30 - a * 0.5}" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
  o += `<g>${ceja(-ex, -c.cejas[0] * -1)}${ceja(ex, c.cejas[1] * -1)}</g>`;
  const my = 52;
  const b = {
    recta: `<path d="M-18 ${my} L18 ${my}" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
    risa: `<path d="M-30 ${my - 8} Q0 ${my + 34} 30 ${my - 8} Z" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>`,
    grande: `<path d="M-38 ${my - 14} Q0 ${my + 62} 38 ${my - 14} Z" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-22 ${my + 18} Q0 ${my + 4} 22 ${my + 18} Q0 ${my + 40} -22 ${my + 18}" fill="#e0647a"/>`,
    o: `<ellipse cx="0" cy="${my + 4}" rx="13" ry="18" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5"/>`,
    torcida: `<path d="M-20 ${my + 4} Q0 ${my - 8} 22 ${my - 6}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
    triste: `<path d="M-22 ${my + 10} Q0 ${my - 10} 22 ${my + 10}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
  }[c.boca];
  return o + b;
}

// ───────────────────────────── poses (grados) ─────────────────────────────
// [hombro, codo] por brazo: hombro 0 = colgando; positivo = se levanta hacia fuera. codo: doblez
const POSES = {
  abajo:    { iz: [8, 4],    de: [-8, -4] },
  sorpresa: { iz: [55, 20],  de: [-55, -20] },
  arriba:   { iz: [150, 10], de: [-150, -10] },
  saludo:   { iz: [8, 4],    de: [-130, -30], ola: "de" },
  senalar:  { iz: [8, 4],    de: [-88, -5] },
  pensar:   { iz: [8, 4],    de: [-35, -125] },
  llevar:   { iz: [30, 80],  de: [-30, -80] },
  celebrar: { iz: [140, 20], de: [-140, -20], bote: true },
  cruzados: { iz: [30, 110], de: [-30, -110] },
  caderas:  { iz: [38, 75],  de: [-38, -75] },
};
export const NOMBRES_POSES = Object.keys(POSES);

function valorEn(pista, t) { let v = null; for (const [tk, val] of pista) { if (t >= tk) v = val; else break; } return v; }

// ───────────────────────────── muñeco ─────────────────────────────
function sombreroSvg(tipo, color) {
  if (!tipo) return "";
  const c = color ?? { fedora: "#6b4328", casco: "#5c6a3e", quepis: "#2f4a8a", osito: "#1c1a22", gorra: "#3b6fc4", cocinero: "#fbfbfb", pelo: "#3a2a24", boina: "#b33a3a", copa: "#1c1a22" }[tipo] ?? "#3b6fc4";
  const sw = `stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"`;
  const o = oscuro(c, 0.28), cl = claro(c, 0.12);
  switch (tipo) {
    case "fedora": return `<ellipse cx="0" cy="-92" rx="170" ry="28" fill="${c}" ${sw}/><path d="M-98 -96 Q-100 -178 -30 -184 Q0 -170 30 -184 Q100 -178 98 -96 Q0 -76 -98 -96Z" fill="${c}" ${sw}/><path d="M-98 -100 Q0 -80 98 -100 L96 -122 Q0 -102 -96 -122Z" fill="${o}" ${sw}/>`;
    case "casco": return `<path d="M-132 -42 Q-136 -170 0 -176 Q136 -170 132 -42 Z" fill="${c}" ${sw}/><path d="M-158 -42 Q0 -64 158 -42 L150 -24 Q0 -44 -150 -24Z" fill="${o}" ${sw}/>`;
    case "quepis": return `<path d="M-120 -96 Q-122 -112 -100 -150 Q0 -180 100 -150 Q122 -112 120 -96Z" fill="${c}" ${sw}/><rect x="-124" y="-112" width="248" height="22" rx="6" fill="${o}" ${sw}/><circle cx="0" cy="-100" r="12" fill="#e0b73a" ${sw}/><path d="M-104 -92 Q0 -68 104 -92 L98 -76 Q0 -52 -98 -76Z" fill="#15141a" ${sw}/>`;
    case "osito": return `<path d="M-98 -78 Q-110 -210 -70 -258 Q0 -290 70 -258 Q110 -210 98 -78Z" fill="${c}" ${sw}/><path d="M-70 -200 Q0 -226 70 -200" fill="none" stroke="${cl}" stroke-width="6"/>`;
    case "gorra": return `<path d="M-116 -70 Q-118 -150 0 -154 Q118 -150 116 -70Z" fill="${c}" ${sw}/><path d="M-20 -72 Q60 -92 150 -70 Q80 -50 -20 -60Z" fill="${o}" ${sw}/>`;
    case "boina": return `<ellipse cx="14" cy="-112" rx="118" ry="46" fill="${c}" ${sw}/><rect x="6" y="-170" width="12" height="18" rx="4" fill="${o}" ${sw}/>`;
    case "copa": return `<ellipse cx="0" cy="-92" rx="150" ry="22" fill="${c}" ${sw}/><rect x="-82" y="-250" width="164" height="160" rx="10" fill="${c}" ${sw}/><rect x="-82" y="-132" width="164" height="24" fill="#b33a3a" ${sw}/>`;
    case "cocinero": return `<rect x="-96" y="-130" width="192" height="56" fill="${c}" ${sw}/><path d="M-100 -128 Q-130 -200 -50 -190 Q0 -230 50 -190 Q130 -200 100 -128Z" fill="${c}" ${sw}/>`;
    case "pelo": return `<path d="M-118 -10 Q-130 -126 0 -124 Q130 -126 118 -10 Q80 -70 0 -76 Q-80 -70 -118 -10Z" fill="${c}" ${sw}/>`;
  }
  return "";
}

export function personaje2d(mundo, op = {}) {
  const T = { ...(TRAJES[op.traje ?? "traje"] ?? TRAJES.traje), ...(op.ropa ? { ropa: op.ropa } : {}), ...(op.pantalon ? { pantalon: op.pantalon } : {}) };
  const piel = op.piel ?? "#fdf8f3";
  const sw = `stroke="${TINTA}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const raiz = el("g", { class: "pj" });
  const cuerpo = el("g");
  raiz.appendChild(cuerpo);
  // sombra de contacto
  raiz.insertBefore(el("ellipse", { cx: 0, cy: 6, rx: 100, ry: 16, fill: "#2a2350", opacity: 0.22 }), cuerpo);

  // piernas + zapatos
  const pierna = (x) => `<g><rect x="${x - 22}" y="-78" width="44" height="74" rx="14" fill="${T.pantalon}" ${sw}/><path d="M${x - 34} -4 Q${x - 36} -30 ${x} -30 Q${x + 40} -30 ${x + 38} -4 Z" fill="${T.zapato}" ${sw}/></g>`;
  const piernas = el("g"); piernas.innerHTML = pierna(-34) + pierna(34);
  cuerpo.appendChild(piernas);

  // tronco
  const tronco = el("g");
  let tr = `<path d="M-84 -248 Q-92 -190 -78 -90 Q0 -62 78 -90 Q92 -190 84 -248 Q0 -270 -84 -248Z" fill="${T.ropa}" ${sw}/>`;
  tr += `<path d="M-60 -250 Q-70 -190 -58 -110" fill="none" stroke="${claro(T.ropa, 0.18)}" stroke-width="10" opacity="0.5" stroke-linecap="round"/>`;
  if (T.camisa) tr += `<path d="M-38 -258 L0 -190 L38 -258 Q0 -272 -38 -258Z" fill="${T.camisa}" ${sw}/>`;
  if (T.corbata) tr += `<path d="M0 -226 L-14 -200 L0 -112 L14 -200Z" fill="${T.corbata}" ${sw}/><path d="M-12 -232 L12 -232 L8 -216 L-8 -216Z" fill="${T.corbata}" ${sw}/>`;
  if (T.camisa) tr += `<path d="M-40 -260 L-6 -222 L-34 -214Z M40 -260 L6 -222 L34 -214Z" fill="${oscuro(T.camisa, 0.06)}" ${sw}/>`;
  if (T.botones) for (let k = 0; k < 3; k++) tr += `<circle cx="${T.corbata ? 34 : 0}" cy="${-190 + k * 34}" r="5" fill="#e9d8a0" stroke="${TINTA}" stroke-width="2"/>`;
  if (T.cinturon) tr += `<rect x="-80" y="-112" width="160" height="16" fill="${T.cinturon}" ${sw}/><rect x="-10" y="-114" width="20" height="20" fill="#d9b73a" ${sw}/>`;
  if (T.bolsas) tr += `<rect x="-62" y="-180" width="40" height="34" rx="4" fill="${oscuro(T.ropa, 0.18)}" ${sw}/><rect x="22" y="-180" width="40" height="34" rx="4" fill="${oscuro(T.ropa, 0.18)}" ${sw}/>`;
  if (T.banda) tr += `<path d="M-70 -246 L-52 -246 L76 -120 L58 -110Z" fill="${T.banda}" ${sw}/>`;
  if (T.medallas) tr += `<circle cx="-46" cy="-170" r="9" fill="#d9b73a" ${sw}/><circle cx="-24" cy="-166" r="9" fill="#c14a3a" ${sw}/><circle cx="-2" cy="-170" r="9" fill="#d9b73a" ${sw}/>`;
  tronco.innerHTML = tr; cuerpo.appendChild(tronco);

  // brazos (dos tramos) con manga y mano blanca
  const brazo = (lado) => {
    const hombro = el("g", { transform: `translate(${lado * 90} -232)` });
    const sup = `<rect x="-17" y="-8" width="34" height="${74}" rx="17" fill="${T.ropa}" ${sw}/>`;
    const codo = el("g", { transform: "translate(0 62)" });
    codo.innerHTML = `<rect x="-15" y="-8" width="30" height="66" rx="15" fill="${T.ropa}" ${sw}/><circle cx="0" cy="68" r="26" fill="#fbf6ee" ${sw}/><path d="M-8 60 Q0 70 8 60" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
    hombro.innerHTML = sup; hombro.appendChild(codo);
    return { hombro, codo, lado };
  };
  const bi = brazo(-1), bd = brazo(1);
  cuerpo.appendChild(bi.hombro); cuerpo.appendChild(bd.hombro);

  // cabeza
  const cabeza = el("g", { transform: "translate(0 -376)" });
  cabeza.innerHTML = `<circle cx="0" cy="0" r="124" fill="${piel}" ${sw}/><ellipse cx="-70" cy="30" rx="22" ry="14" fill="#f3b9b0" opacity="0.55"/><ellipse cx="70" cy="30" rx="22" ry="14" fill="#f3b9b0" opacity="0.55"/>`;
  const gCara = el("g"); cabeza.appendChild(gCara);
  if (op.bigote) cabeza.appendChild(el("path", { d: "M-38 32 Q-20 18 0 30 Q20 18 38 32 Q20 44 0 38 Q-20 44 -38 32Z", fill: TINTA }));
  if (op.gafas) cabeza.appendChild(svgDe(`<circle cx="-42" cy="-8" r="26" fill="none" stroke="${TINTA}" stroke-width="5"/><circle cx="42" cy="-8" r="26" fill="none" stroke="${TINTA}" stroke-width="5"/><path d="M-16 -8 L16 -8" stroke="${TINTA}" stroke-width="5"/>`));
  const gSomb = el("g"); gSomb.innerHTML = sombreroSvg(op.sombrero, op.colorSombrero);
  cabeza.appendChild(gSomb);
  cuerpo.appendChild(cabeza);

  const r = azar(op.semilla ?? 7 + mundo.personajes.length * 11);
  const parpadeos = []; { let t = r() * 1.2; while (t < 600) { parpadeos.push(t); t += 0.7 + r() * 2.2; } }
  const pj = {
    raiz, pos: op.pos ?? [540, 1500], escala: op.escala ?? 1, flip: !!op.flip,
    camino: null,                 // [[t, x, y], ...] (si no, se queda en pos)
    caras: [[0, "normal"]], poses: [[0, "abajo"]], saltos: [], visible: null,   // visible: [[desde, hasta], ...]
    mirar: [],                    // [[t, -1|1]] hacia dónde se vuelve (1 = derecha)
    actualizar(t) {
      if (pj.visible && !pj.visible.some(([a, b]) => t >= a && t < b)) { raiz.setAttribute("display", "none"); return; }
      raiz.removeAttribute("display");
      let [x, y] = pj.pos;
      if (pj.camino) {
        let a = pj.camino[0];
        for (const k of pj.camino) { if (t >= k[0]) a = k; }
        const i = pj.camino.indexOf(a), b = pj.camino[i + 1];
        x = a[1]; y = a[2];
        if (b) { const u = suave((t - a[0]) / (b[0] - a[0])); x = lerp(a[1], b[1], u); y = lerp(a[2], b[2], u); }
      }
      const dirV = valorEn(pj.mirar, t);
      const sx = (dirV !== null ? dirV : pj.flip ? -1 : 1) * pj.escala;
      // salto / bote
      let salto = 0;
      for (const ts of pj.saltos) { const u = t - ts; if (u >= 0 && u < 0.45) { const v = u / 0.45; salto = Math.max(salto, 4 * v * (1 - v) * 38); } }
      const pose = POSES[valorEn(pj.poses, t) ?? "abajo"] ?? POSES.abajo;
      const bote = pose.bote ? Math.abs(Math.sin(t * 9)) * 14 : 0;
      const respira = Math.sin(t * 2.4 + pj.pos[0]) * 2.5;
      raiz.setAttribute("transform", `translate(${x} ${y - salto - bote}) scale(${sx} ${pj.escala})`);
      cabeza.setAttribute("transform", `translate(0 ${-376 + respira})`);
      tronco.setAttribute("transform", `translate(0 ${respira * 0.4})`);
      const ola = (b, base) => (pose.ola && ((pose.ola === "de" && b.lado === 1) || (pose.ola === "iz" && b.lado === -1)) ? Math.sin(t * 11) * 14 : 0) + base;
      bi.hombro.setAttribute("transform", `translate(${-90} ${-232 + respira * 0.4}) rotate(${ola(bi, pose.iz[0])})`);
      bd.hombro.setAttribute("transform", `translate(${90} ${-232 + respira * 0.4}) rotate(${ola(bd, pose.de[0])})`);
      bi.codo.setAttribute("transform", `translate(0 62) rotate(${pose.iz[1]})`);
      bd.codo.setAttribute("transform", `translate(0 62) rotate(${pose.de[1]})`);
      // cara y parpadeo
      const nombre = valorEn(pj.caras, t) ?? "normal";
      let p = false;
      for (const tb of parpadeos) { if (t >= tb && t < tb + 0.12) p = true; }
      const clave = nombre + (p ? "-p" : "");
      if (gCara.dataset.k !== clave) { gCara.innerHTML = dibujarCara(nombre, p); gCara.dataset.k = clave; }
    },
  };
  mundo.personajes.push(pj);
  mundo.capaPersonajes.appendChild(raiz);
  return pj;
}

// ───────────────────────────── cámara ─────────────────────────────
function estadoCamara(keys, t) {
  let cur = { x: keys[0].x, y: keys[0].y, zoom: keys[0].zoom ?? 1, giro: keys[0].giro ?? 0 };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]; if (t < k.t) break;
    const nx = { x: k.x, y: k.y, zoom: k.zoom ?? 1, giro: k.giro ?? 0 };
    if (k.corte) { cur = nx; continue; }
    const u = suave((t - k.t) / (k.dur ?? 0.8));
    cur = { x: lerp(cur.x, nx.x, u), y: lerp(cur.y, nx.y, u), zoom: lerp(cur.zoom, nx.zoom, u), giro: lerp(cur.giro, nx.giro, u) };
  }
  // deriva lenta dentro de cada plano (empuje suave), para que nunca esté quieto
  let ult = keys[0]; for (const k of keys) { if (t >= k.t) ult = k; }
  const emp = ult.empuje ?? 0.03;
  cur.zoom *= 1 + emp * Math.min(t - ult.t, 6) / 6;
  return cur;
}

// ───────────────────────────── mundo ─────────────────────────────
export function crearMundo2d(cont, { ancho = ANCHO, alto = ALTO } = {}) {
  cont.innerHTML = "";
  const svg = el("svg", { viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, xmlns: NS });
  svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block;background:#222";
  const mundoG = el("g");                       // lo que mueve la cámara
  const capaFondo = el("g"), capaPersonajes = el("g"), capaFrente = el("g");
  mundoG.append(capaFondo, capaPersonajes, capaFrente);
  const defs = el("defs", {}, `<clipPath id="pantalla"><rect width="${ancho}" height="${alto}"/></clipPath>`);
  svg.append(defs, mundoG);
  cont.appendChild(svg);

  const mundo = {
    svg, personajes: [], capaPersonajes, capaFondo, capaFrente, animaciones: [], decorados: [], camaraKeys: [{ t: 0, x: ancho / 2, y: alto / 2, zoom: 1 }],
    animar(f) { mundo.animaciones.push(f); },
    /** Pone un decorado (de la biblioteca) visible entre `desde` y `hasta` segundos. */
    decorado(nombre, { desde = 0, hasta = 9999, ...op } = {}) {
      const fn = DECORADOS[nombre]; if (!fn) throw new Error(`No hay decorado «${nombre}». Hay: ${Object.keys(DECORADOS).join(", ")}.`);
      const g = fn(op); capaFondo.appendChild(g);
      mundo.decorados.push({ g, desde, hasta }); return g;
    },
    /** Una cosa suelta dibujada con SVG (un atrezo de la biblioteca o el tuyo), visible entre desde y hasta. */
    atrezo(nombre, { desde = 0, hasta = 9999, frente = false, ...op } = {}) {
      const fn = ATREZOS[nombre]; if (!fn) throw new Error(`No hay atrezo «${nombre}». Hay: ${Object.keys(ATREZOS).join(", ")}.`);
      const g = fn(op); (frente ? capaFrente : capaFondo).appendChild(g);
      mundo.decorados.push({ g, desde, hasta, op }); return g;
    },
    personaje: (op) => personaje2d(mundo, op),
    camara(keys) { mundo.camaraKeys = keys.slice().sort((a, b) => a.t - b.t); },
    render(t) {
      const c = estadoCamara(mundo.camaraKeys, t);
      mundoG.setAttribute("transform", `translate(${ancho / 2} ${alto / 2}) rotate(${c.giro}) scale(${c.zoom}) translate(${-c.x} ${-c.y})`);
      for (const d of mundo.decorados) d.g.setAttribute("display", t >= d.desde && t < d.hasta ? "inline" : "none");
      for (const f of mundo.animaciones) f(t);
      for (const p of mundo.personajes) p.actualizar(t);
    },
    async listo() { try { await document.fonts.ready; } catch (e) { /* sigue */ } },
  };
  return mundo;
}

// ───────────────────────────── biblioteca de decorados ─────────────────────────────
// Cada decorado es 1500 px de ancho (la cámara puede moverse a los lados) y 1920 de alto, y se dibuja plano
// con contorno de tinta fino, como el vídeo de referencia.
const DECORADOS = {};
const ATREZOS = {};
export { DECORADOS, ATREZOS };

const S = `stroke="${TINTA}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const caja = (x, y, w, h, fill, r = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${S} ${extra}/>`;

DECORADOS.despacho = ({ pared = "#7f8d6c", madera = "#8a5a33", suelo = "#a8743e" } = {}) => {
  const g = el("g");
  let h = "";
  const X0 = -210, W = 1500;
  h += `<rect x="${X0}" y="0" width="${W}" height="1300" fill="${pared}"/>`;
  // papel pintado: rayas finas
  for (let x = X0; x < X0 + W; x += 60) h += `<rect x="${x}" y="0" width="22" height="1300" fill="${claro(pared, 0.06)}"/>`;
  // zócalo de madera
  h += `<rect x="${X0}" y="1130" width="${W}" height="200" fill="${madera}" ${S}/>`;
  for (let x = X0; x < X0 + W; x += 150) h += `<path d="M${x} 1150 L${x} 1310" stroke="${oscuro(madera, 0.3)}" stroke-width="4"/>`;
  h += `<rect x="${X0}" y="1118" width="${W}" height="22" fill="${claro(madera, 0.12)}" ${S}/>`;
  // suelo: tablas en perspectiva
  h += `<rect x="${X0}" y="1330" width="${W}" height="900" fill="${suelo}"/>`;
  for (let k = 0; k < 7; k++) { const y = 1330 + k * k * 12 + 18; h += `<path d="M${X0} ${y} L${X0 + W} ${y}" stroke="${oscuro(suelo, 0.28)}" stroke-width="${3 + k * 0.6}"/>`; }
  // ventana con ciudad y lluvia
  h += caja(50, 150, 350, 520, "#9cc7e8", 10);
  h += `<path d="M60 560 L60 440 L100 440 L100 380 L150 380 L150 470 L210 470 L210 330 L260 330 L260 500 L330 500 L330 410 L390 410 L390 560Z" fill="#6a7ea5" ${S}/>`;
  h += `<path d="M50 410 L400 410 M225 150 L225 670" stroke="${TINTA}" stroke-width="10"/>`;
  h += caja(34, 666, 382, 30, claro(madera, 0.2), 6);
  h += `<path d="M20 130 L84 130 Q74 400 90 690 L10 690 Q30 400 20 130Z M366 130 L430 130 Q420 400 436 690 L356 690 Q376 400 366 130Z" fill="#6e2f35" ${S}/>`;
  // cuadro del agente
  h += `<g transform="translate(40 0)">`;
  h += caja(380, 150, 230, 290, "#c9a24a", 8) + caja(402, 172, 186, 246, "#e8e0c8", 4);
  h += `<circle cx="495" cy="268" r="46" fill="#fdf8f3" ${S}/><path d="M440 244 Q495 200 550 244 L560 252 L430 252Z" fill="#6b4328" ${S}/><path d="M470 284 Q495 300 520 284" fill="none" stroke="${TINTA}" stroke-width="5"/><path d="M420 410 Q495 330 570 410Z" fill="#8a5a33" ${S}/>`;
  h += caja(430, 440, 130, 40, "#2a2530", 4) + `<text x="495" y="468" font-family="Montserrat, sans-serif" font-weight="800" font-size="19" fill="#f6e7c1" text-anchor="middle">NUESTRO AGENTE</text>` + `</g>`;
  // corcho con mapa y chinchetas
  h += caja(660, 170, 340, 260, "#c08a52", 8) + caja(676, 186, 308, 228, "#d9a56a", 4);
  h += `<path d="M720 230 L780 210 L840 250 L830 330 L770 380 L730 340Z" fill="#a8c47a" ${S}/><path d="M770 250 L900 300" stroke="#c14a3a" stroke-width="4" stroke-dasharray="10 8"/><circle cx="900" cy="300" r="9" fill="#c14a3a" ${S}/><circle cx="780" cy="260" r="9" fill="#2f55b3" ${S}/>`;
  h += caja(880, 200, 70, 90, "#f4efe0", 3) + `<circle cx="915" cy="236" r="16" fill="#fdf8f3" ${S}/>`;
  h += `<text x="830" y="410" font-family="Montserrat, sans-serif" font-weight="900" font-size="20" fill="${TINTA}" text-anchor="middle">OPERACIÓN</text>`;
  // reloj de pared
  h += `<circle cx="1030" cy="520" r="46" fill="#f4efe0" ${S}/><path d="M1030 520 L1030 488 M1030 520 L1052 532" stroke="${TINTA}" stroke-width="6"/>`;
  // archivadores
  h += caja(1100, 760, 260, 420, "#7d8a8c", 8);
  for (let k = 0; k < 3; k++) h += caja(1116, 780 + k * 130, 228, 116, "#8f9ca0", 6) + caja(1200, 828 + k * 130, 60, 16, "#d9d5c4", 4);
  // alfombra + mesa de despacho
  h += `<path d="M120 1560 L980 1560 L1040 1760 L60 1760Z" fill="#7c2d3a" ${S}/><path d="M170 1580 L930 1580 L980 1730 L110 1730Z" fill="#963a48"/>`;
  h += caja(230, 1010, 640, 270, "#8a5a33", 10) + caja(206, 990, 688, 40, "#a8743e", 8);
  h += caja(260, 1050, 270, 200, "#7a4e2c", 6) + caja(560, 1050, 270, 200, "#7a4e2c", 6);
  h += caja(370, 1130, 60, 16, "#d9b73a", 4) + caja(670, 1130, 60, 16, "#d9b73a", 4);
  // objetos de la mesa: lámpara verde, taza, papeles, máquina de escribir
  h += `<path d="M720 990 L736 900 L780 840 L840 860 L800 900 L780 990Z" fill="#2f6b45" ${S}/><ellipse cx="760" cy="990" rx="46" ry="12" fill="#2a3a2a" ${S}/>`;
  h += caja(300, 946, 150, 44, "#e8e0c8", 4) + caja(340, 930, 150, 24, "#f4efe0", 3);
  h += `<path d="M560 990 L560 940 Q560 920 610 920 Q660 920 660 940 L660 990Z" fill="#f4efe0" ${S}/><path d="M660 950 Q690 950 690 970 Q690 990 660 982" fill="none" stroke="${TINTA}" stroke-width="5"/>`;
  // planta
  h += `<path d="M-20 1180 L10 1010 L100 1010 L130 1180Z" fill="#b5643c" ${S}/><path d="M55 1010 Q-20 900 0 800 M55 1010 Q50 880 80 780 M55 1010 Q130 900 150 820" fill="none" stroke="#3f8a4a" stroke-width="16" stroke-linecap="round"/>`;
  g.innerHTML = h; return g;
};

// ───────────────────────────── atrezos (cosas con texto) ─────────────────────────────
ATREZOS.calendario = ({ pos = [540, 900], tam = 1, mes = "JULIO", anio = "1942", giro = -4 } = {}) => {
  const g = el("g", { transform: `translate(${pos[0]} ${pos[1]}) rotate(${giro}) scale(${tam})` });
  g.innerHTML = `<rect x="-190" y="-170" width="380" height="380" rx="14" fill="#f6f1e6" ${S}/><rect x="-190" y="-170" width="380" height="96" rx="14" fill="#c9302c" ${S}/>` +
    [-130, -70, -10, 50, 110].map((x) => `<circle cx="${x + 10}" cy="-170" r="9" fill="#f6f1e6" ${S}/>`).join("") +
    `<text x="0" y="-100" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="64" fill="#fff" text-anchor="middle">${anio}</text>` +
    `<text x="0" y="80" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="96" fill="${TINTA}" text-anchor="middle">${mes}</text>`;
  return g;
};
ATREZOS.documento = ({ pos = [540, 900], ancho = 380, alto = 480, lineas = ["INFORME Nº 7"], giro = 0 } = {}) => {
  const g = el("g", { transform: `translate(${pos[0]} ${pos[1]}) rotate(${giro})` });
  g.innerHTML = `<rect x="${-ancho / 2}" y="${-alto / 2}" width="${ancho}" height="${alto}" fill="#f4efe0" ${S}/>` +
    lineas.map((l, i) => `<text x="${-ancho / 2 + 28}" y="${-alto / 2 + 64 + i * 46}" font-family="Montserrat, sans-serif" font-weight="800" font-size="30" fill="${TINTA}">${l}</text>`).join("") +
    [0, 1, 2, 3].map((i) => `<path d="M${-ancho / 2 + 28} ${alto / 2 - 150 + i * 30} L${ancho / 2 - 28} ${alto / 2 - 150 + i * 30}" stroke="#bdb59c" stroke-width="5"/>`).join("");
  return g;
};
ATREZOS.cartel = ({ pos = [540, 900], texto = "CAFÉ", ancho = 320, alto = 90, fondo = "#2a2530", tinta = "#f6e7c1", tam = 44 } = {}) => {
  const g = el("g", { transform: `translate(${pos[0]} ${pos[1]})` });
  g.innerHTML = `<rect x="${-ancho / 2}" y="${-alto / 2}" width="${ancho}" height="${alto}" rx="8" fill="${fondo}" ${S}/><text x="0" y="${tam * 0.35}" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="${tam}" fill="${tinta}" text-anchor="middle">${texto}</text>`;
  return g;
};
