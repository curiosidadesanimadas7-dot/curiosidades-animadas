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
  // desde el 17/12: oficios con detalle (para parecerse a Ricks Clips)
  piloto:     { ropa: "#8a5a2c", pantalon: "#55646f", zapato: "#2a1d18", camisa: "#e8d9b0", pañuelo: "#c9302c", cuello: "#efe3c8", parches: true, medallas: true, cinturon: "#3a2a1a", botones: true },
  comandante: { ropa: "#1f3566", pantalon: "#1b2c52", zapato: "#101018", camisa: "#f6f1e6", corbata: "#1a1a2a", charreteras: "#d9b73a", medallas: true, dobleBoton: true, banda: "#d9b73a" },
  cubierta:   { ropa: "#f2c81c", pantalon: "#2f3a52", zapato: "#2a1d18", chaleco: "#f2c81c", reflectante: true, cinturon: "#3a2a1a" },
  mecanico:   { ropa: "#c9302c", pantalon: "#2a2f3c", zapato: "#1c1a22", chaleco: "#c9302c", reflectante: true, bolsas: true, cinturon: "#3a2a1a" },
  astronauta: { ropa: "#f1f3f6", pantalon: "#e3e7ee", zapato: "#59627a", cinturon: "#c9302c", bolsas: true, parches: true },
  banquero:   { ropa: "#2a2f3c", pantalon: "#242833", zapato: "#101018", camisa: "#f6f1e6", corbata: "#c9302c", botones: true, medallas: false, cuello: null },
  cientifico: { ropa: "#f4f6f8", pantalon: "#3a4660", zapato: "#1c1a22", camisa: "#8fc1e8", corbata: "#2f55b3", bolsas: true, parches: false },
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
  sereno:   { ojos: "cerrados", cejas: [0, 0], boca: "sonrisa" },
  astuto:   { ojos: "parpado", cejas: [-10, 6], boca: "sonrisa" },
  serio:    { ojos: "parpado", cejas: [4, 4], boca: "recta" },
  furioso:  { ojos: "puntos", cejas: [22, 22], boca: "dientes" },
  carcajada:{ ojos: "arco", cejas: [-10, -10], boca: "grande" },
  pillo:    { ojos: "parpado", cejas: [-12, 8], boca: "dientesrisa" },   // la sonrisa con dientes y el párpado caído (Ricks Clips)
  orgulloso:{ ojos: "arco", cejas: [-6, -6], boca: "dientesrisa" },
};
export const NOMBRES_CARAS = Object.keys(CARAS);

function dibujarCara(nombre, parpadeo, hablar = -1, piel = "#fdf8f3") {
  const c = CARAS[nombre] ?? CARAS.normal;
  let o = "";
  const ex = 42, ey = -8;
  const ojo = (x, k) => {
    if (parpadeo || c.ojos === "cerrados") return `<path d="M${x - 15} ${ey} Q${x} ${ey + 8} ${x + 15} ${ey}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
    if (c.ojos === "arco") return `<path d="M${x - 15} ${ey + 6} Q${x} ${ey - 14} ${x + 15} ${ey + 6}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
    if (c.ojos === "guino" && k > 0) return `<path d="M${x - 15} ${ey + 6} Q${x} ${ey - 14} ${x + 15} ${ey + 6}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`;
    if (c.ojos === "parpado") return `<ellipse cx="${x}" cy="${ey + 2}" rx="12" ry="13" fill="${TINTA}"/><path d="M${x - 19} ${ey - 12} L${x + 19} ${ey - 12} L${x + 19} ${ey + 1} L${x - 19} ${ey + 1}Z" fill="${piel}"/><path d="M${x - 19} ${ey + 1} L${x + 19} ${ey + 1}" stroke="${TINTA}" stroke-width="7" stroke-linecap="round"/>`;
    if (c.ojos === "grandes") return `<ellipse cx="${x}" cy="${ey}" rx="17" ry="20" fill="#fff" stroke="${TINTA}" stroke-width="4"/><circle cx="${x}" cy="${ey + 1}" r="7" fill="${TINTA}"/>`;
    return `<ellipse cx="${x}" cy="${ey}" rx="12.5" ry="15" fill="${TINTA}"/><circle cx="${x + 4}" cy="${ey - 5}" r="4" fill="#fff"/>`;
  };
  o += ojo(-ex, -1) + ojo(ex, 1);
  // v > 0: ceja de enfado (el extremo de dentro más bajo); v < 0: de pena o duda (el de dentro más alto)
  const ceja = (x, lado, v) => `<path d="M${x - 20} ${ey - 32 + (lado < 0 ? -v : v) / 2} L${x + 20} ${ey - 32 + (lado < 0 ? v : -v) / 2}" stroke="${TINTA}" stroke-width="12" stroke-linecap="round"/>`;
  o += ceja(-ex, -1, c.cejas[0]) + ceja(ex, 1, c.cejas[1]);
  const my = 52;
  const b = {
    recta: `<path d="M-18 ${my} L18 ${my}" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
    risa: `<path d="M-30 ${my - 8} Q0 ${my + 34} 30 ${my - 8} Z" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>`,
    grande: `<path d="M-38 ${my - 14} Q0 ${my + 62} 38 ${my - 14} Z" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-22 ${my + 18} Q0 ${my + 4} 22 ${my + 18} Q0 ${my + 40} -22 ${my + 18}" fill="#e0647a"/>`,
    o: `<ellipse cx="0" cy="${my + 4}" rx="13" ry="18" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5"/>`,
    torcida: `<path d="M-20 ${my + 4} Q0 ${my - 8} 22 ${my - 6}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
    triste: `<path d="M-22 ${my + 10} Q0 ${my - 10} 22 ${my + 10}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
    sonrisa: `<path d="M-26 ${my - 4} Q0 ${my + 22} 26 ${my - 4}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/>`,
    dientes: `<path d="M-34 ${my - 6} Q0 ${my - 18} 34 ${my - 6} L30 ${my + 22} Q0 ${my + 30} -30 ${my + 22}Z" fill="#fdf8f3" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-32 ${my + 8} L32 ${my + 8} M-14 ${my - 12} L-14 ${my + 26} M0 ${my - 14} L0 ${my + 28} M14 ${my - 12} L14 ${my + 26}" stroke="${TINTA}" stroke-width="3"/>`,
    dientesrisa: `<path d="M-46 ${my - 10} Q0 ${my + 42} 46 ${my - 10} Q0 ${my + 4} -46 ${my - 10}Z" fill="#fdf8f3" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-30 ${my - 2} L-28 ${my + 12} M-15 ${my + 3} L-14 ${my + 18} M0 ${my + 4} L0 ${my + 20} M15 ${my + 3} L14 ${my + 18} M30 ${my - 2} L28 ${my + 12}" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>`,
    media: `<ellipse cx="0" cy="${my + 4}" rx="20" ry="11" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5"/>`,
    abierta: `<path d="M-30 ${my - 6} Q0 ${my - 14} 30 ${my - 6} Q34 ${my + 40} 0 ${my + 44} Q-34 ${my + 40} -30 ${my - 6}Z" fill="#7a1f2b" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-18 ${my + 28} Q0 ${my + 14} 18 ${my + 28} Q0 ${my + 42} -18 ${my + 28}" fill="#e0647a"/>`,
  }[hablar >= 0 && !["risa", "grande", "dientes", "o"].includes(c.boca) ? ["recta", "media", "abierta", "media"][hablar] : hablar >= 0 && c.boca !== "dientes" ? ["grande", "media", "grande", "risa"][hablar] : c.boca];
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
    case "casco-piloto": {
      const az = color ?? "#2f4f8f";
      return `<path d="M-134 -26 Q-146 -182 0 -190 Q146 -182 134 -26 Q0 -70 -134 -26Z" fill="${az}" ${sw}/>` +
        `<path d="M-134 -26 Q-160 40 -126 78 L-98 30Z" fill="${oscuro(az, 0.12)}" ${sw}/><path d="M134 -26 Q160 40 126 78 L98 30Z" fill="${oscuro(az, 0.12)}" ${sw}/>` +
        `<path d="M-130 -52 Q0 -92 130 -52 L128 -76 Q0 -116 -128 -76Z" fill="#d9b73a" ${sw}/>` +
        `<path d="M0 -168 L10 -142 L38 -142 L16 -126 L24 -100 L0 -116 L-24 -100 L-16 -126 L-38 -142 L-10 -142Z" fill="#f6d34a" ${sw}/>` +
        `<path d="M-60 -150 Q0 -176 60 -150" fill="none" stroke="${claro(az, 0.25)}" stroke-width="8" stroke-linecap="round" opacity=".7"/>`;
    }
    case "orejeras": {
      const c2 = color ?? "#e8a720";
      return `<path d="M-128 -30 Q-130 -160 0 -162 Q130 -160 128 -30" fill="none" stroke="${TINTA}" stroke-width="22" stroke-linecap="round"/><path d="M-128 -30 Q-130 -160 0 -162 Q130 -160 128 -30" fill="none" stroke="#3a3a46" stroke-width="12" stroke-linecap="round"/>` +
        `<rect x="-158" y="-64" width="46" height="92" rx="22" fill="${c2}" ${sw}/><rect x="112" y="-64" width="46" height="92" rx="22" fill="${c2}" ${sw}/>`;
    }
    case "casco-astronauta": return `<path d="M-142 40 Q-166 -190 0 -196 Q166 -190 142 40 Q150 150 0 160 Q-150 150 -142 40Z" fill="#dfe8f4" opacity=".28" ${sw}/><path d="M-120 -90 Q0 -150 120 -90" fill="none" stroke="#fff" stroke-width="12" opacity=".8" stroke-linecap="round"/><path d="M-150 120 L150 120 L160 160 L-160 160Z" fill="#d6dbe4" ${sw}/><rect x="-46" y="136" width="92" height="22" rx="6" fill="#c9302c" ${sw}/>`;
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
  if (T.chaleco) tr += `<path d="M-84 -248 Q-92 -190 -78 -90 L-30 -96 L-30 -250Z M84 -248 Q92 -190 78 -90 L30 -96 L30 -250Z" fill="${T.chaleco}" ${sw}/>`;
  if (T.reflectante) tr += `<path d="M-80 -150 Q0 -128 80 -150 L80 -128 Q0 -106 -80 -128Z" fill="#f4f1e6" ${sw}/><path d="M-78 -196 Q0 -174 78 -196 L78 -178 Q0 -156 -78 -178Z" fill="#c8c8d0" opacity=".9"/>`;
  if (T.dobleBoton) for (let k = 0; k < 3; k++) tr += `<circle cx="-18" cy="${-200 + k * 34}" r="6" fill="#d9b73a" stroke="${TINTA}" stroke-width="2"/><circle cx="18" cy="${-200 + k * 34}" r="6" fill="#d9b73a" stroke="${TINTA}" stroke-width="2"/>`;
  if (T.cuello) tr += `<path d="M-60 -262 Q-84 -246 -76 -222 L-30 -232 Z M60 -262 Q84 -246 76 -222 L30 -232 Z" fill="${T.cuello}" ${sw}/><path d="M-66 -250 L-60 -226 M-52 -256 L-44 -232 M66 -250 L60 -226 M52 -256 L44 -232" stroke="${TINTA}" stroke-width="2.5" opacity=".6"/>`;
  if (T.pañuelo) tr += `<path d="M-34 -262 Q0 -236 34 -262 L24 -218 L0 -196 L-24 -218Z" fill="${T.pañuelo}" ${sw}/>`;
  if (T.charreteras) tr += `<path d="M-104 -250 L-64 -258 L-60 -236 L-100 -230Z M104 -250 L64 -258 L60 -236 L100 -230Z" fill="${T.charreteras}" ${sw}/><path d="M-96 -246 L-66 -252 M96 -246 L66 -252" stroke="${TINTA}" stroke-width="2.5"/>`;
  if (T.parches) tr += `<circle cx="52" cy="-170" r="17" fill="#c9302c" ${sw}/><path d="M52 -182 L56 -172 L66 -172 L58 -166 L61 -156 L52 -162 L43 -156 L46 -166 L38 -172 L48 -172Z" fill="#f6d34a" stroke="${TINTA}" stroke-width="1.5"/><rect x="-66" y="-196" width="36" height="22" rx="3" fill="#f4f1e6" ${sw}/><path d="M-60 -188 L-36 -188 M-60 -181 L-42 -181" stroke="${TINTA}" stroke-width="2"/>`;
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
  const cabeza = el("g", { transform: "translate(0 -352) scale(0.84)" });   // 17/12: cabeza un 16 % más pequeña
  // 17/12: cabeza redonda con orejas (Rubén no quiere óvalos)
  cabeza.innerHTML = `<g><ellipse cx="-122" cy="14" rx="19" ry="28" fill="${piel}" ${sw}/><path d="M-124 6 Q-116 14 -124 28" fill="none" stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="122" cy="14" rx="19" ry="28" fill="${piel}" ${sw}/><path d="M124 6 Q116 14 124 28" fill="none" stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round"/></g>` +
    `<circle cx="0" cy="0" r="124" fill="${piel}" ${sw}/>`;
  const gCara = el("g"); cabeza.appendChild(gCara);
  if (op.bigote) {
    const est = op.bigote === "manillar" ? "M-12 30 Q-40 14 -70 24 Q-96 32 -86 6 Q-72 40 -26 42 Q-6 42 0 36 Q6 42 26 42 Q72 40 86 6 Q96 32 70 24 Q40 14 12 30 Q0 24 -12 30Z" : op.bigote === "cepillo" ? "M-30 26 Q0 16 30 26 L26 44 Q0 38 -26 44Z" : "M-38 32 Q-20 18 0 30 Q20 18 38 32 Q20 44 0 38 Q-20 44 -38 32Z";
    cabeza.appendChild(el("path", { d: est, fill: op.colorBigote ?? TINTA, stroke: TINTA, "stroke-width": 2.5, "stroke-linejoin": "round" }));
  }
  if (op.patillas) cabeza.appendChild(svgDe(`<path d="M-122 -30 Q-146 -8 -132 30 Q-120 8 -108 -4Z M122 -30 Q146 -8 132 30 Q120 8 108 -4Z" fill="${op.patillas}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`));
  if (op.cabello && !op.sombrero) cabeza.appendChild(svgDe(`<path d="M-122 -20 Q-140 -132 -40 -150 Q-30 -178 10 -160 Q40 -182 70 -150 Q144 -130 122 -20 Q112 -76 60 -92 Q0 -66 -60 -92 Q-112 -76 -122 -20Z" fill="${op.cabello}" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>`));
  if (op.cabello) cabeza.appendChild(svgDe(`<path d="M-124 -52 L-146 -78 L-122 -84 L-136 -112 L-106 -104 L-96 -128Z M124 -52 L146 -78 L122 -84 L136 -112 L106 -104 L96 -128Z" fill="${op.cabello}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`));
  if (op.pecas) cabeza.appendChild(svgDe(`<g fill="#c98a6a" opacity=".7"><circle cx="-60" cy="22" r="3.5"/><circle cx="-46" cy="30" r="3.5"/><circle cx="-72" cy="34" r="3.5"/><circle cx="60" cy="22" r="3.5"/><circle cx="46" cy="30" r="3.5"/><circle cx="72" cy="34" r="3.5"/></g>`));
  if (op.gafas) cabeza.appendChild(svgDe(`<circle cx="-42" cy="-8" r="26" fill="none" stroke="${TINTA}" stroke-width="5"/><circle cx="42" cy="-8" r="26" fill="none" stroke="${TINTA}" stroke-width="5"/><path d="M-16 -8 L16 -8" stroke="${TINTA}" stroke-width="5"/>`));
  const gSomb = el("g"); gSomb.innerHTML = sombreroSvg(op.sombrero, op.colorSombrero);
  cabeza.appendChild(gSomb);
  cuerpo.appendChild(cabeza);

  const r = azar(op.semilla ?? 7 + mundo.personajes.length * 11);
  const parpadeos = []; { let t = r() * 1.2; while (t < 600) { parpadeos.push(t); t += 0.7 + r() * 2.2; } }
  const pj = {
    // 18/12: tamaño y posición FIJADOS por código (las cabezas no tapan los subtítulos, que van en y≈1170-1246): escala ≤ 0.85 y pies en y ≥ 1740
    raiz, pos: (() => { const p = op.pos ?? [540, 1740]; return [p[0], Math.max(p[1], 1740)]; })(), escala: Math.min(op.escala ?? 0.85, 0.85), flip: !!op.flip,
    camino: null,                 // [[t, x, y], ...] (si no, se queda en pos)
    caras: [[0, "normal"]], poses: [[0, "abajo"]], saltos: [], visible: null,
    habla: [],                    // [[desde, hasta], ...] cuando habla: abre y cierra la boca y mueve la cabeza   // visible: [[desde, hasta], ...]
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
      const hab = pj.habla.some(([a, b]) => t >= a && t < b);
      const fz = pj.pos[0] * 0.013;   // 17/12: movimiento constante (nada de imágenes quietas)
      const incl = (hab ? Math.sin(t * 4.3 + pj.pos[0]) * 2.2 : 0) + Math.sin(t * 1.15 + fz) * 1.6, bot = hab ? Math.abs(Math.sin(t * 8.5)) * 3 : 0;
      cabeza.setAttribute("transform", `translate(0 ${-352 + respira - bot}) rotate(${incl}) scale(0.84)`);
      tronco.setAttribute("transform", `translate(0 ${respira * 0.4}) rotate(${Math.sin(t * 1.4 + fz) * 1.1})`);
      // gesticulación: los brazos se mueven siempre un poco y más cuando habla
      const gh = hab ? 1.6 : 0.7, gi = Math.sin(t * 3.1 + fz) * 7 * gh, gd = Math.sin(t * 2.6 + fz + 1.7) * 7 * gh;
      const ola = (b, base) => (pose.ola && ((pose.ola === "de" && b.lado === 1) || (pose.ola === "iz" && b.lado === -1)) ? Math.sin(t * 11) * 14 : 0) + base;
      bi.hombro.setAttribute("transform", `translate(${-90} ${-232 + respira * 0.4}) rotate(${ola(bi, pose.iz[0]) + gi})`);
      bd.hombro.setAttribute("transform", `translate(${90} ${-232 + respira * 0.4}) rotate(${ola(bd, pose.de[0]) + gd})`);
      bi.codo.setAttribute("transform", `translate(0 62) rotate(${pose.iz[1] + gi * 1.3})`);
      bd.codo.setAttribute("transform", `translate(0 62) rotate(${pose.de[1] + gd * 1.3})`);
      // cara y parpadeo
      const nombre = valorEn(pj.caras, t) ?? "normal";
      let p = false;
      for (const tb of parpadeos) { if (t >= tb && t < tb + 0.12) p = true; }
      const fase = hab ? Math.floor(((t * 9 + Math.sin(t * 5.3) * 2) % 4 + 4) % 4) : -1;
      const clave = nombre + (p ? "-p" : "") + fase;
      if (gCara.dataset.k !== clave) { gCara.innerHTML = dibujarCara(nombre, p, fase, piel); gCara.dataset.k = clave; }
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
  const emp = ult.empuje ?? 0.10;   // 17/12: acercamiento lento y visible (10 % en 6 s)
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
  // líneas «dibujadas a mano» (20/12): un temblor muy suave que cambia 8 veces por segundo, para que no parezca hecho por ordenador
  defs.appendChild(svgDe(`<filter id="temblor" filterUnits="userSpaceOnUse" x="-10" y="-10" width="${ancho + 20}" height="${alto + 20}"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="1" seed="1" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>`));
  const lapiz = el("g", { filter: "url(#temblor)" }); lapiz.appendChild(mundoG);
  svg.append(defs, lapiz);
  const ruido = defs.querySelector("feTurbulence");
  cont.appendChild(svg);

  const mundo = {
    svg, personajes: [], capaPersonajes, capaFondo, capaFrente, animaciones: [], decorados: [], camaraKeys: [{ t: 0, x: ancho / 2, y: alto / 2, zoom: 1 }],
    animar(f) { mundo.animaciones.push(f); },
    /** Pone un decorado (de la biblioteca) visible entre `desde` y `hasta` segundos. */
    decorado(nombre, { desde = 0, hasta = 9999, ...op } = {}) {
      const fn = DECORADOS[nombre]; if (!fn) throw new Error(`No hay decorado «${nombre}». Hay: ${Object.keys(DECORADOS).join(", ")}.`);
      const g = fn(op); g.setAttribute("data-layout-ignore", "true"); capaFondo.appendChild(g);
      mundo.decorados.push({ g, desde, hasta }); return g;
    },
    /** Una cosa suelta dibujada con SVG (un atrezo de la biblioteca o el tuyo), visible entre desde y hasta. */
    atrezo(nombre, { desde = 0, hasta = 9999, frente = false, ...op } = {}) {
      const fn = ATREZOS[nombre]; if (!fn) throw new Error(`No hay atrezo «${nombre}». Hay: ${Object.keys(ATREZOS).join(", ")}.`);
      const g = fn(op); g.setAttribute("data-layout-ignore", "true"); (frente ? capaFrente : capaFondo).appendChild(g);
      mundo.decorados.push({ g, desde, hasta, op }); return g;
    },
    /** Dibuja lo tuyo con SVG (un decorado o un objeto que no esté en la biblioteca): html = el contenido del <svg>, en coordenadas de pantalla (1080×1920). */
    dibujar(html, { desde = 0, hasta = 9999, frente = false } = {}) {
      const g = svgDe(html); g.setAttribute("data-layout-ignore", "true"); (frente ? capaFrente : capaFondo).appendChild(g); mundo.decorados.push({ g, desde, hasta }); return g;
    },
    personaje: (op) => personaje2d(mundo, op),
    /** Mapa animado con países, ciudades y flechas: await mundo.mapa({ region, ciudades, flechas, ... }). */
    mapa: (op) => mapa(mundo, op),
    camara(keys) { mundo.camaraKeys = keys.slice().sort((a, b) => a.t - b.t); },
    render(t) {
      const c = estadoCamara(mundo.camaraKeys, t);
      mundoG.setAttribute("transform", `translate(${ancho / 2} ${alto / 2}) rotate(${c.giro}) scale(${c.zoom}) translate(${-c.x} ${-c.y})`);
      for (const d of mundo.decorados) d.g.setAttribute("display", t >= d.desde && t < d.hasta ? "inline" : "none");
      for (const f of mundo.animaciones) f(t);
      for (const p of mundo.personajes) p.actualizar(t);
      ruido?.setAttribute("seed", String(1 + (Math.floor(t * 8) % 4)));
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

// ───────────────────────────── más decorados (1/12) ─────────────────────────────
const cielo = (id, a, b, h = 1300, X0 = -210, W = 1500) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="${X0}" y="0" width="${W}" height="${h}" fill="url(#${id})"/>`;
const ventanaC = (x, y, w, h, marco = "#f4ead6") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#5f8bc0" ${S}/><rect x="${x - 10}" y="${y - 12}" width="${w + 20}" height="14" fill="${marco}" ${S}/><path d="M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h * 0.5} L${x + w} ${y + h * 0.5}" stroke="${TINTA}" stroke-width="4"/>`;
const adoquines = (X0, W, y0, filas = 9) => {
  let h = `<rect x="${X0}" y="${y0}" width="${W}" height="800" fill="#8f8f98"/>`;
  for (let f = 0; f < filas; f++) { const y = y0 + 20 + f * f * 5 + f * 22; for (let x = X0 - (f % 2) * 50; x < X0 + W; x += 100 + f * 6) h += `<rect x="${x}" y="${y}" width="${96 + f * 6}" height="${20 + f * 3}" rx="8" fill="${f % 2 ? "#9a9aa4" : "#85858f"}" stroke="#6c6c76" stroke-width="2"/>`; }
  return h;
};

/** Calle de ciudad vista de frente: fachadas con rótulos y toldos, adoquines, farola, quiosco y tranvía. */
DECORADOS.calle = ({ rotulos = ["CAFÉ", "SASTRERÍA", "FARMACIA"], colores = ["#f6c89a", "#f6d98a", "#ef9f86"], toldos = ["#2f55b3", "#c9302c", "#2f55b3"], quiosco = "PRENSA", tranvia = "MADRID" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += cielo("cielo-calle", "#7fb4e6", "#d7ecf8", 1000);
  h += `<circle cx="900" cy="120" r="54" fill="#fff3b0" ${S}/>`;
  const AN = 440;
  for (let i = 0; i < 4; i++) {
    const x = -200 + i * (AN + 10), col = colores[i % colores.length];
    h += `<rect x="${x}" y="160" width="${AN}" height="1000" fill="${col}" ${S}/><rect x="${x}" y="160" width="${AN}" height="34" fill="${claro(col, 0.18)}" ${S}/>`;
    for (let fila = 0; fila < 3; fila++) for (let c = 0; c < 2; c++) {
      const vx = x + 54 + c * 190, vy = 240 + fila * 220;
      h += ventanaC(vx, vy, 120, 150);
      h += `<rect x="${vx - 14}" y="${vy + 118}" width="148" height="64" fill="none" ${S}/><path d="M${vx - 14} ${vy + 140} L${vx + 134} ${vy + 140}" stroke="${TINTA}" stroke-width="3"/>`;
      if ((i + fila + c) % 3 === 0) h += `<rect x="${vx + 12}" y="${vy + 150}" width="28" height="28" fill="#d9532c" ${S}/>`;
    }
    h += `<rect x="${x}" y="890" width="${AN}" height="270" fill="${oscuro(col, 0.08)}" ${S}/>`;
    h += `<rect x="${x + 40}" y="930" width="${AN - 80}" height="200" fill="#9ec4e2" ${S}/><path d="M${x + AN / 2} 930 L${x + AN / 2} 1130" stroke="${TINTA}" stroke-width="4"/>`;
    h += `<rect x="${x + 50}" y="836" width="${AN - 100}" height="52" fill="#2a2530" ${S}/><text x="${x + AN / 2}" y="874" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="36" fill="#f6e7c1" text-anchor="middle">${rotulos[i % rotulos.length]}</text>`;
    for (let k = 0; k < 8; k++) h += `<rect x="${x + 20 + k * 50}" y="900" width="50" height="46" fill="${k % 2 ? "#fff6e6" : toldos[i % toldos.length]}" ${S}/>`;
  }
  h += `<rect x="${X0}" y="1160" width="${W}" height="110" fill="#c9c6c4" ${S}/>` + adoquines(X0, W, 1270);
  h += `<rect x="40" y="540" width="22" height="640" fill="#2f3a35" ${S}/><path d="M18 540 L84 540 L70 450 L32 450Z" fill="#fff0b8" ${S}/><path d="M26 450 L76 450 L51 410Z" fill="#2f3a35" ${S}/>`;
  h += `<rect x="690" y="880" width="320" height="300" fill="#2f6b45" ${S}/><rect x="670" y="850" width="360" height="46" fill="#245a3a" ${S}/><text x="850" y="885" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="34" fill="#f6e7c1" text-anchor="middle">${quiosco}</text>`;
  for (let k = 0; k < 3; k++) h += `<rect x="${712 + k * 98}" y="930" width="84" height="120" fill="#f4efe0" ${S}/><text x="${754 + k * 98}" y="970" font-family="Montserrat, sans-serif" font-weight="800" font-size="16" fill="${TINTA}" text-anchor="middle">GUERRA</text><path d="M${722 + k * 98} 990 L${786 + k * 98} 990 M${722 + k * 98} 1010 L${786 + k * 98} 1010" stroke="#bdb59c" stroke-width="4"/>`;
  h += `<g transform="translate(120 1000)"><rect x="0" y="0" width="520" height="170" rx="14" fill="#f0c030" ${S}/><rect x="0" y="108" width="520" height="30" fill="#d6402f" ${S}/>` + [0, 1, 2, 3].map((k) => `<rect x="${24 + k * 120}" y="26" width="96" height="60" rx="6" fill="#a9d4ef" ${S}/>`).join("") + `<rect x="30" y="-30" width="140" height="30" rx="6" fill="#2f55b3" ${S}/><text x="100" y="-8" font-family="Montserrat, sans-serif" font-weight="800" font-size="20" fill="#f6e7c1" text-anchor="middle">${tranvia}</text><circle cx="90" cy="172" r="22" fill="#2a2530" ${S}/><circle cx="430" cy="172" r="22" fill="#2a2530" ${S}/></g>`;
  g.innerHTML = h; return g;
};

/** Playa del desembarco: atardecer, mar con barcos, arena con erizos antitanque y alambrada. */
DECORADOS.playa = ({ cielo1 = "#e8a56a", cielo2 = "#f6dca8" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += cielo("cielo-playa", cielo1, cielo2, 900);
  h += `<circle cx="820" cy="300" r="70" fill="#fff3c0" ${S}/>`;
  h += `<rect x="${X0}" y="720" width="${W}" height="620" fill="#6d8fa8"/>`;
  for (let k = 0; k < 14; k++) { const y = 740 + k * 34; h += `<path d="M${X0} ${y} Q${X0 + 100} ${y - 12} ${X0 + 200} ${y} T${X0 + 400} ${y} T${X0 + 600} ${y} T${X0 + 800} ${y} T${X0 + 1000} ${y} T${X0 + 1200} ${y} T${X0 + 1400} ${y} T${X0 + 1500} ${y}" fill="none" stroke="${k % 2 ? "#86a8be" : "#587a92"}" stroke-width="5"/>`; }
  for (let k = 0; k < 6; k++) { const x = 40 + k * 190, y = 690 + (k % 2) * 20; h += `<path d="M${x} ${y} L${x + 120} ${y} L${x + 100} ${y + 34} L${x + 14} ${y + 34}Z" fill="#59656b" ${S}/><rect x="${x + 40}" y="${y - 24}" width="40" height="24" fill="#6c777c" ${S}/>`; }
  h += `<path d="M${X0} 1240 Q300 1180 700 1230 T${X0 + W} 1200 L${X0 + W} 1930 L${X0} 1930Z" fill="#e8d3a0" ${S}/><path d="M${X0} 1262 Q300 1202 700 1252 T${X0 + W} 1222" fill="none" stroke="#fff" stroke-width="10" opacity="0.8"/>`;
  for (let k = 0; k < 4; k++) { const x = 90 + k * 280, y = 1330 + (k % 2) * 40; const d = `M${x - 50} ${y} L${x + 50} ${y + 90} M${x + 50} ${y} L${x - 50} ${y + 90} M${x} ${y - 20} L${x} ${y + 110}`; h += `<path d="${d}" stroke="${TINTA}" stroke-width="16" stroke-linecap="round"/><path d="${d}" stroke="#5a5560" stroke-width="9" stroke-linecap="round"/>`; }
  h += `<path d="M${X0} 1500 L${X0 + W} 1500" stroke="${TINTA}" stroke-width="5"/>`;
  for (let k = 0; k < 14; k++) h += `<path d="M${-190 + k * 100} 1500 l14 -14 m-14 14 l14 14 m-14 -14 l-14 -14 m14 14 l-14 14" stroke="${TINTA}" stroke-width="4"/>`;
  g.innerHTML = h; return g;
};

/** Palacio: paredes rojas con molduras doradas, bandera, retrato, suelo de ajedrez y alfombra roja. */
DECORADOS.palacio = ({ bandera = "uk" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += `<rect x="${X0}" y="0" width="${W}" height="1240" fill="#a4242c"/>`;
  for (let k = 0; k < 5; k++) { const x = X0 + 30 + k * 300; h += `<rect x="${x}" y="130" width="230" height="900" fill="none" stroke="#d9b73a" stroke-width="10"/><rect x="${x + 26}" y="156" width="178" height="848" fill="none" stroke="#d9b73a" stroke-width="4"/>`; }
  h += `<rect x="${X0}" y="1210" width="${W}" height="40" fill="#d9b73a" ${S}/>`;
  if (bandera === "uk") h += `<g transform="translate(60 40)"><rect x="0" y="0" width="300" height="180" fill="#1f3a80"/><path d="M0 0 L300 180 M300 0 L0 180" stroke="#f6f1e6" stroke-width="36"/><path d="M0 0 L300 180 M300 0 L0 180" stroke="#c9302c" stroke-width="12"/><path d="M150 0 L150 180 M0 90 L300 90" stroke="#f6f1e6" stroke-width="56"/><path d="M150 0 L150 180 M0 90 L300 90" stroke="#c9302c" stroke-width="32"/><rect x="0" y="0" width="300" height="180" fill="none" ${S}/></g><rect x="56" y="40" width="8" height="620" fill="#d9b73a" ${S}/>`;
  h += `<rect x="520" y="150" width="300" height="360" fill="#d9b73a" ${S}/><rect x="544" y="174" width="252" height="312" fill="#6b3a2a" ${S}/><circle cx="670" cy="300" r="62" fill="#fdf8f3" ${S}/><path d="M580 486 Q670 360 760 486Z" fill="#1f3a80" ${S}/>`;
  h += `<rect x="${X0}" y="1250" width="${W}" height="800" fill="#ece7dc"/>`;
  for (let f = 0; f < 8; f++) { const y0 = 1250 + f * f * 9 + f * 18, y1 = 1250 + (f + 1) * (f + 1) * 9 + (f + 1) * 18; for (let c = -6; c < 14; c++) { if ((c + f) % 2) continue; const w0 = 120 + f * 18; h += `<rect x="${X0 + c * w0}" y="${y0}" width="${w0}" height="${y1 - y0}" fill="#2a2530"/>`; } }
  h += `<path d="M380 1250 L700 1250 L900 1960 L120 1960Z" fill="#c9302c" ${S}/><path d="M410 1250 L170 1960 M670 1250 L850 1960" stroke="#d9b73a" stroke-width="8" fill="none"/>`;
  g.innerHTML = h; return g;
};

/** Embajada: fachada de piedra, puerta con escalones, placa y farol. */
DECORADOS.embajada = ({ placa = "BRITISH EMBASSY" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += cielo("cielo-emb", "#8ec1ea", "#dcecf6", 700);
  h += `<rect x="${X0}" y="120" width="${W}" height="1180" fill="#d8c8a6" ${S}/>`;
  for (let f = 0; f < 18; f++) for (let c = 0; c < 11; c++) h += `<rect x="${X0 + c * 140 + (f % 2) * 70}" y="${140 + f * 64}" width="136" height="60" fill="${(f + c) % 3 ? "#d8c8a6" : "#ccbb96"}" stroke="#b4a37e" stroke-width="2"/>`;
  h += `<rect x="330" y="360" width="420" height="700" fill="#5a3a26" ${S}/><rect x="360" y="392" width="360" height="668" fill="#7a4a2c" ${S}/><rect x="380" y="420" width="140" height="240" fill="#6b3f26" ${S}/><rect x="560" y="420" width="140" height="240" fill="#6b3f26" ${S}/><circle cx="690" cy="760" r="14" fill="#d9b73a" ${S}/>`;
  h += `<rect x="260" y="1060" width="560" height="50" fill="#e8e0cc" ${S}/><rect x="220" y="1110" width="640" height="50" fill="#f0e8d6" ${S}/><rect x="180" y="1160" width="720" height="50" fill="#f6efde" ${S}/>`;
  h += `<rect x="810" y="540" width="190" height="90" fill="#d9b73a" ${S}/><text x="905" y="580" font-family="Montserrat, sans-serif" font-weight="800" font-size="19" fill="${TINTA}" text-anchor="middle">${placa.split(" ")[0]}</text><text x="905" y="606" font-family="Montserrat, sans-serif" font-weight="800" font-size="19" fill="${TINTA}" text-anchor="middle">${placa.split(" ").slice(1).join(" ")}</text>`;
  h += `<rect x="150" y="560" width="14" height="260" fill="#2f3a35" ${S}/><rect x="120" y="520" width="74" height="54" rx="6" fill="#fff0b8" ${S}/>`;
  h += adoquines(X0, W, 1210, 8);
  g.innerHTML = h; return g;
};

/** Campo con costa: batería de cañones y carros de combate sobre hierba, mar al fondo. */
DECORADOS.campo = () => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += cielo("cielo-campo", "#9ecbea", "#e4f1f6", 700);
  h += `<rect x="${X0}" y="520" width="${W}" height="200" fill="#6f95ad"/><path d="M${X0} 560 L${X0 + W} 560 M${X0} 610 L${X0 + W} 610 M${X0} 660 L${X0 + W} 660" stroke="#88abc0" stroke-width="5"/>`;
  h += `<path d="M${X0} 720 Q300 650 700 720 T${X0 + W} 700 L${X0 + W} 1930 L${X0} 1930Z" fill="#7cb84e" ${S}/>`;
  for (let k = 0; k < 4; k++) h += `<g transform="translate(${60 + k * 270} ${770 + (k % 2) * 24})"><rect x="0" y="22" width="120" height="30" rx="6" fill="#5b6a44" ${S}/><rect x="30" y="0" width="60" height="26" rx="6" fill="#5b6a44" ${S}/><rect x="60" y="8" width="90" height="8" fill="#4a5738" ${S}/></g>`;
  h += `<path d="M${X0} 1000 L${X0 + W} 1000" stroke="${TINTA}" stroke-width="4"/>`;
  for (let k = 0; k < 15; k++) h += `<path d="M${-200 + k * 100} 1000 l0 -50" stroke="${TINTA}" stroke-width="4"/>`;
  h += `<g transform="translate(180 1060)"><rect x="0" y="40" width="680" height="140" fill="#b9b3a6" ${S}/><rect x="80" y="-30" width="520" height="80" fill="#a8a296" ${S}/><rect x="-200" y="-6" width="360" height="40" fill="#6c6a60" ${S}/></g>`;
  g.innerHTML = h; return g;
};

// ───────────────────────────── atrezos que cuentan la historia ─────────────────────────────
ATREZOS.periodico = ({ pos = [540, 900], cabecera = "DIARIO", titular = "ALEMANIA AVANZA EN EUROPA", sub = "MADRID, ENERO 1941", tam = 1, giro = 0 } = {}) => {
  const g = el("g", { transform: `translate(${pos[0]} ${pos[1]}) rotate(${giro}) scale(${tam})` });
  const w = titular.split(" ");
  g.innerHTML = `<rect x="-170" y="-130" width="340" height="260" fill="#f4efe0" ${S}/><rect x="-170" y="-130" width="340" height="40" fill="${TINTA}"/><text x="0" y="-100" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="#f6e7c1" text-anchor="middle">${cabecera}</text><text x="0" y="-40" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="30" fill="#b33a3a" text-anchor="middle">${w.slice(0, 2).join(" ")}</text><text x="0" y="0" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="30" fill="${TINTA}" text-anchor="middle">${w.slice(2).join(" ")}</text><text x="0" y="40" font-family="Montserrat, sans-serif" font-weight="700" font-size="18" fill="${TINTA}" text-anchor="middle">${sub}</text>` + [0, 1, 2].map((i) => `<path d="M-140 ${70 + i * 18} L140 ${70 + i * 18}" stroke="#bdb59c" stroke-width="5"/>`).join("");
  return g;
};
ATREZOS.corcho = ({ pos = [540, 800], ancho = 900, alto = 1100, fotos = 12, rotulo = "AGENTE", semilla = 5, hilos = 14 } = {}) => {
  const g = el("g", { transform: `translate(${pos[0]} ${pos[1]})` }); const r = azar(semilla);
  let h = `<rect x="${-ancho / 2}" y="${-alto / 2}" width="${ancho}" height="${alto}" rx="16" fill="#b9814c" ${S}/><rect x="${-ancho / 2 + 22}" y="${-alto / 2 + 22}" width="${ancho - 44}" height="${alto - 44}" fill="#d9a56a" ${S}/>`;
  const pts = []; const filasN = Math.max(1, Math.ceil(fotos / 3) - 1);
  for (let i = 0; i < fotos; i++) { const c = i % 3, f = Math.floor(i / 3); pts.push([-ancho / 2 + 130 + c * ((ancho - 260) / 2) + (r() - 0.5) * 40, -alto / 2 + 150 + f * ((alto - 300) / filasN) + (r() - 0.5) * 30]); }
  for (let i = 0; i < hilos; i++) { const a = pts[Math.floor(r() * pts.length)], b = pts[Math.floor(r() * pts.length)]; h += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#c9302c" stroke-width="4" opacity="0.9"/>`; }
  pts.forEach(([x, y], i) => { const rot = (r() - 0.5) * 8; h += `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-70" y="-84" width="140" height="170" fill="#f6f1e6" ${S}/><rect x="-56" y="-70" width="112" height="100" fill="#3a3640"/><text x="0" y="12" font-family="Archivo Black, sans-serif" font-weight="900" font-size="64" fill="#f6f1e6" text-anchor="middle">?</text><text x="0" y="62" font-family="Montserrat, sans-serif" font-weight="800" font-size="17" fill="${TINTA}" text-anchor="middle">${rotulo} Nº ${i + 1}</text><circle cx="0" cy="-84" r="9" fill="#c9302c" ${S}/></g>`; });
  g.innerHTML = h; return g;
};

// ───────────────────────────── mapa animado ─────────────────────────────
const ES_PAISES = { "United Kingdom": "INGLATERRA", France: "FRANCIA", Spain: "ESPAÑA", Portugal: "PORTUGAL", Germany: "ALEMANIA", Italy: "ITALIA", Ireland: "IRLANDA", Belgium: "BÉLGICA", Netherlands: "P. BAJOS", Switzerland: "SUIZA", Austria: "AUSTRIA", Poland: "POLONIA", Russia: "RUSIA", Norway: "NORUEGA", Sweden: "SUECIA", Finland: "FINLANDIA", Denmark: "DINAMARCA", Morocco: "MARRUECOS", Algeria: "ARGELIA", Turkey: "TURQUÍA", Greece: "GRECIA", Romania: "RUMANÍA", Ukraine: "UCRANIA", "United States of America": "EE. UU.", Canada: "CANADÁ", Mexico: "MÉXICO", Brazil: "BRASIL", Argentina: "ARGENTINA", China: "CHINA", India: "INDIA", Japan: "JAPÓN", Egypt: "EGIPTO", Libya: "LIBIA", Czechia: "CHEQUIA", Hungary: "HUNGRÍA", Australia: "AUSTRALIA", "South Africa": "SUDÁFRICA", "Saudi Arabia": "ARABIA S.", Iran: "IRÁN", Iraq: "IRAK", Tunisia: "TÚNEZ", Bulgaria: "BULGARIA", Serbia: "SERBIA" };
export const REGIONES = { europa: [[-14, 34], [34, 61]], mundo: [[-170, -56], [175, 76]], espana: [[-10.5, 35.5], [4.8, 44.2]], mediterraneo: [[-10, 29], [38, 47]], norteamerica: [[-130, 15], [-55, 56]], asia: [[25, 0], [150, 62]], africa: [[-20, -36], [55, 38]], sudamerica: [[-82, -56], [-34, 14]], oriente: [[24, 12], [65, 44]], atlantico: [[-80, 5], [10, 60]] };
let _geo = null;
async function cargarGeo() {
  if (_geo) return _geo;
  const [d3, topo, datos] = await Promise.all([
    import("https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/+esm"), import("https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm"),
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json").then((r) => r.json()),
  ]);
  _geo = { d3, paises: topo.feature(datos, datos.objects.countries).features };
  return _geo;
}
/**
 * Mapa que se dibuja con países en colores planos, ciudades con su nombre y flechas que se trazan solas.
 *   await mundo.mapa({ region: "europa", pos:[540,900], ancho: 1000, alto: 1300, desde, hasta,
 *     ciudades: [{ n: "Londres", lon: -0.12, lat: 51.5 }, ...], resaltar: ["FRANCIA"],
 *     flechas: [{ de: [-3.7, 40.4], a: [-0.12, 51.5], t: 2, dur: 1.5, color: "#c9302c" }] })
 */
async function mapa(mundo, { region = "europa", pos = [540, 900], ancho = 1000, alto = 1300, desde = 0, hasta = 9999, ciudades = [], flechas = [], resaltar = [], nombres = true, frente = false } = {}) {
  const { d3, paises } = await cargarGeo();
  const [[x0, y0], [x1, y1]] = REGIONES[region] ?? region;
  const caja = { type: "MultiPoint", coordinates: [[x0, y0], [x1, y1]] };
  const proy = d3.geoMercator().fitExtent([[0, 0], [ancho, alto]], caja);
  const cam = d3.geoPath(proy);
  const g = el("g", { transform: `translate(${pos[0] - ancho / 2} ${pos[1] - alto / 2})` });
  const clip = `clip-mapa-${mundo.decorados.length}`;
  let h = `<defs><clipPath id="${clip}"><rect width="${ancho}" height="${alto}" rx="18"/></clipPath></defs><rect width="${ancho}" height="${alto}" rx="18" fill="#a9cfe0" ${S}/><g clip-path="url(#${clip})">`;
  const paleta = ["#a8c47a", "#e8c88a", "#f0d9a8", "#c9d98a", "#e6b98a"];
  paises.forEach((p, i) => {
    const nom = p.properties.name; const es = ES_PAISES[nom];
    const col = resaltar.includes(es) ? "#e07a5f" : paleta[(nom.length + i) % paleta.length];
    h += `<path d="${cam(p) ?? ""}" fill="${col}" stroke="#5a4a3a" stroke-width="1.6"/>`;
  });
  if (nombres) paises.forEach((p) => { const es = ES_PAISES[p.properties.name]; if (!es) return; const c = proy(d3.geoCentroid(p)); if (!c || c[0] < 30 || c[0] > ancho - 30 || c[1] < 30 || c[1] > alto - 30) return; h += `<text x="${c[0]}" y="${c[1]}" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="${es.length > 8 ? 22 : 28}" fill="#4a3a2a" opacity="0.8" text-anchor="middle" stroke="#f6f1e6" stroke-width="4" paint-order="stroke">${es}</text>`; });
  for (const c of ciudades) { const [x, y] = proy([c.lon, c.lat]); h += `<circle cx="${x}" cy="${y}" r="9" fill="#2a2530" stroke="#f6f1e6" stroke-width="3"/><text x="${x + 14}" y="${y - 10}" font-family="Montserrat, sans-serif" font-weight="800" font-size="26" fill="${TINTA}" stroke="#f6f1e6" stroke-width="5" paint-order="stroke">${c.n}</text>`; }
  h += `</g>`;
  g.innerHTML = h;
  const flechasG = [];
  for (const f of flechas) {
    const A = proy(f.de), B = proy(f.a), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.18;
    const col = f.color ?? "#c9302c";
    const p = el("path", { d: `M${A[0]} ${A[1]} Q${mx} ${my} ${B[0]} ${B[1]}`, fill: "none", stroke: col, "stroke-width": 12, "stroke-linecap": "round" });
    const cab = el("path", { d: "M0 0 L-34 -18 L-34 18Z", fill: col, stroke: TINTA, "stroke-width": 4, "stroke-linejoin": "round" });
    g.appendChild(p); g.appendChild(cab);
    flechasG.push({ p, cab, len: p.getTotalLength(), f });
  }
  g.setAttribute("data-layout-ignore", "true");
  (frente ? mundo.capaFrente : mundo.capaFondo).appendChild(g);
  mundo.decorados.push({ g, desde, hasta });
  mundo.animaciones.push((t) => {
    for (const { p, cab, len, f } of flechasG) {
      const u = suave((t - f.t) / (f.dur ?? 1.2));
      p.setAttribute("stroke-dasharray", `${len} ${len}`); p.setAttribute("stroke-dashoffset", String(len * (1 - u)));
      const pt = p.getPointAtLength(len * u), pt2 = p.getPointAtLength(Math.min(len, len * u + 2));
      const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      cab.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${ang})`); cab.setAttribute("display", u > 0.02 ? "inline" : "none");
    }
  });
  return g;
}

// ───────────────────── decorados con mucho detalle (17/12, para parecerse a Ricks Clips) ─────────────────────
const PUNTOS = (x0, y0, w, h, paso, col, r = 2.2) => { let s = ""; for (let y = y0; y < y0 + h; y += paso) for (let x = x0 + ((y / paso) % 2 ? paso / 2 : 0); x < x0 + w; x += paso) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`; return s; };
const NUBE = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-110 30 Q-130 -10 -80 -14 Q-70 -60 -20 -50 Q20 -86 60 -46 Q116 -50 118 4 Q146 34 100 40Z" fill="#fff" ${S}/></g>`;

/** Cubierta de un portaaviones: mar, cielo, torre de mando, avión con morro rojo, cubierta con líneas, barandilla y cajas. */
DECORADOS.portaaviones = ({ matricula = "01", nombre = "USS LIBERTY", cielo1 = "#4f9ee0", cielo2 = "#cfe8f6" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += cielo("cielo-pa", cielo1, cielo2, 900);
  h += `<circle cx="180" cy="190" r="70" fill="#fff6c2" ${S}/>`;
  h += NUBE(560, 160, 1.3) + NUBE(980, 300, 1) + NUBE(60, 410, 0.9);
  // gaviotas
  h += `<path d="M380 300 Q394 284 408 300 Q422 284 436 300" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/><path d="M470 360 Q480 348 490 360 Q500 348 510 360" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>`;
  // mar
  h += `<rect x="${X0}" y="700" width="${W}" height="260" fill="#1d6fb8" ${S}/>`;
  for (let k = 0; k < 9; k++) { const y = 730 + k * 26; h += `<path d="M${X0 + (k % 2) * 60} ${y} q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="${k % 2 ? "#5aa9e0" : "#124d85"}" stroke-width="5" stroke-linecap="round"/>`; }
  // barcos lejanos
  h += `<g transform="translate(700 668)"><path d="M0 40 L160 40 L140 0 L20 0Z" fill="#8a94a3" ${S}/><rect x="52" y="-30" width="50" height="30" fill="#aab3c0" ${S}/><rect x="70" y="-60" width="8" height="30" fill="#5a6372" ${S}/></g>`;
  // cubierta (suelo)
  h += `<rect x="${X0}" y="930" width="${W}" height="1600" fill="#6d7788" ${S}/>`;
  h += PUNTOS(X0, 950, W, 1000, 46, "#59627a");
  for (let k = 0; k < 6; k++) h += `<path d="M${X0} ${1080 + k * k * 26} L${X0 + W} ${1080 + k * k * 26}" stroke="#4e566a" stroke-width="${3 + k}" opacity=".8"/>`;
  // líneas amarillas y flechas
  h += `<path d="M-210 1440 L1290 1440" stroke="#f2c81c" stroke-width="22"/><path d="M-210 1440 L1290 1440" stroke="${TINTA}" stroke-width="2" stroke-dasharray="26 18"/>`;
  h += `<path d="M-210 1260 L1290 1330" stroke="#f4f1e6" stroke-width="10" stroke-dasharray="70 40"/>`;
  h += `<path d="M300 1700 L420 1560 L540 1700 L470 1700 L470 1900 L370 1900 L370 1700Z" fill="#f2c81c" ${S}/>`;
  h += `<text x="780" y="1760" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="190" fill="#f4f1e6" stroke="${TINTA}" stroke-width="8" paint-order="stroke" text-anchor="middle">${matricula}</text>`;
  // borde de la cubierta, red de seguridad y barandilla
  h += `<rect x="${X0}" y="910" width="${W}" height="36" fill="#444d5f" ${S}/><rect x="${X0}" y="946" width="${W}" height="14" fill="#2c3342"/>`;
  for (let x = X0 + 20; x < X0 + W; x += 120) h += `<rect x="${x}" y="830" width="12" height="82" fill="#f2c81c" ${S}/>`;
  h += `<path d="M${X0} 850 L${X0 + W} 850 M${X0} 880 L${X0 + W} 880" stroke="#f2c81c" stroke-width="8"/>`;
  // torre de mando (isla) a la derecha
  h += `<g transform="translate(700 0)">` +
    `<rect x="30" y="470" width="320" height="470" fill="#9aa4b4" ${S}/><rect x="10" y="440" width="360" height="40" fill="#7e8898" ${S}/>` +
    `<rect x="60" y="260" width="250" height="190" fill="#a9b3c2" ${S}/><rect x="40" y="240" width="290" height="30" fill="#7e8898" ${S}/>` +
    [0, 1, 2, 3].map((k) => `<rect x="${78 + k * 58}" y="300" width="42" height="64" rx="5" fill="#8fc7f0" ${S}/>`).join("") +
    [0, 1, 2].map((k) => [0, 1, 2].map((j) => `<rect x="${70 + k * 96}" y="${520 + j * 120}" width="62" height="72" rx="8" fill="#bde3ff" ${S}/><path d="M${70 + k * 96} ${556 + j * 120} L${132 + k * 96} ${556 + j * 120}" stroke="${TINTA}" stroke-width="3"/>`).join("")).join("") +
    `<rect x="150" y="150" width="14" height="100" fill="#59627a" ${S}/><path d="M80 150 Q157 90 234 150Z" fill="#d8dde6" ${S}/><path d="M157 90 L157 40" stroke="${TINTA}" stroke-width="6"/><path d="M157 40 L230 56 L157 72Z" fill="#c9302c" ${S}/>` +
    `<text x="190" y="905" font-family="Archivo Black, Montserrat, sans-serif" font-weight="900" font-size="60" fill="#f4f1e6" stroke="${TINTA}" stroke-width="4" paint-order="stroke" text-anchor="middle">${matricula}</text></g>`;
  // el avión (morro rojo con dientes de tiburón)
  h += `<g transform="translate(-150 640)">` +
    `<path d="M120 250 Q40 210 40 150 Q40 80 150 70 L560 62 Q700 60 760 140 Q720 230 560 250Z" fill="#c9d6e6" ${S}/>` +
    `<path d="M40 150 Q40 80 150 70 L190 70 L190 250 L120 250 Q40 210 40 150Z" fill="#d9362c" ${S}/>` +
    `<path d="M48 168 L88 176 L100 156 L124 180 L148 158 L168 184 L186 160" fill="#fdf8f3" ${S}/>` +
    `<ellipse cx="320" cy="82" rx="90" ry="44" fill="#8fc7f0" ${S}/><path d="M260 80 Q320 30 380 80" fill="#bde3ff" ${S}/>` +
    `<path d="M560 70 L690 -110 L740 -110 L700 70Z" fill="#2f55b3" ${S}/><text x="660" y="-30" font-family="Archivo Black, sans-serif" font-size="46" fill="#fff" stroke="${TINTA}" stroke-width="3" paint-order="stroke" text-anchor="middle">${matricula}</text>` +
    `<path d="M300 170 L420 330 L500 330 L440 170Z" fill="#a9b6c8" ${S}/>` +
    `<circle cx="230" cy="270" r="40" fill="${TINTA}"/><circle cx="230" cy="270" r="22" fill="#9aa4b4"/><circle cx="570" cy="270" r="40" fill="${TINTA}"/><circle cx="570" cy="270" r="22" fill="#9aa4b4"/>` +
    `<path d="M230 232 L230 190 M570 232 L570 190" stroke="${TINTA}" stroke-width="10"/></g>`;
  // cajas, barriles, conos y cuerda en primer plano
  h += `<g transform="translate(-60 1520)"><rect x="0" y="0" width="190" height="150" fill="#b8844a" ${S}/><path d="M0 50 L190 50 M95 0 L95 150" stroke="${TINTA}" stroke-width="4"/><text x="95" y="112" font-family="Montserrat, sans-serif" font-weight="800" font-size="30" fill="${TINTA}" text-anchor="middle">NAVY</text></g>`;
  h += `<g transform="translate(940 1560)"><rect x="0" y="0" width="120" height="170" rx="16" fill="#c9302c" ${S}/><rect x="0" y="40" width="120" height="18" fill="#e8d8a0" ${S}/><rect x="0" y="112" width="120" height="18" fill="#e8d8a0" ${S}/></g>`;
  for (const [x, y] of [[860, 1730], [300, 1830], [1000, 1850]]) h += `<g transform="translate(${x} ${y})"><path d="M-30 0 L30 0 L12 -80 L-12 -80Z" fill="#f08a1c" ${S}/><path d="M-22 -26 L22 -26 M-17 -52 L17 -52" stroke="#fff" stroke-width="8"/><rect x="-40" y="0" width="80" height="14" rx="4" fill="#2a2f3c" ${S}/></g>`;
  h += `<text x="540" y="1892" font-family="Archivo Black, Montserrat, sans-serif" font-size="46" fill="#f4f1e6" opacity=".55" text-anchor="middle">${nombre}</text>`;
  g.innerHTML = h; return g;
};

/** Laboratorio: azulejos, ventana de noche, pizarra con fórmulas, mesas con matraces que burbujean, microscopio y estantes. */
DECORADOS.laboratorio = ({ pared = "#5fb8a8", suelo = "#d8d2c2" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += `<rect x="${X0}" y="0" width="${W}" height="1360" fill="${pared}"/>`;
  for (let y = 560; y < 1300; y += 70) h += `<path d="M${X0} ${y} L${X0 + W} ${y}" stroke="${oscuro(pared, 0.16)}" stroke-width="3"/>`;
  for (let x = X0; x < X0 + W; x += 70) h += `<path d="M${x} 560 L${x} 1300" stroke="${oscuro(pared, 0.16)}" stroke-width="3"/>`;
  h += `<rect x="${X0}" y="540" width="${W}" height="26" fill="${claro(pared, 0.35)}" ${S}/>`;
  // ventana con ciudad de noche
  h += `<rect x="760" y="130" width="320" height="380" fill="#16284f" ${S}/>` + [0, 1, 2, 3, 4].map((k) => `<rect x="${780 + k * 58}" y="${340 - (k % 3) * 40}" width="46" height="${170 + (k % 3) * 40}" fill="#25396b" ${S}/><rect x="${790 + k * 58}" y="${360 - (k % 3) * 40}" width="10" height="10" fill="#f6d34a"/><rect x="${810 + k * 58}" y="${390 - (k % 3) * 40}" width="10" height="10" fill="#f6d34a"/>`).join("") + `<circle cx="1010" cy="200" r="26" fill="#fff3b0" ${S}/><path d="M920 130 L920 510 M760 320 L1080 320" stroke="${TINTA}" stroke-width="8"/><rect x="744" y="116" width="352" height="22" fill="#e8e2d0" ${S}/>`;
  // pizarra con fórmulas
  h += `<rect x="-20" y="150" width="660" height="360" rx="10" fill="#2c3b36" ${S}/><rect x="-34" y="134" width="688" height="22" fill="#b8844a" ${S}/><rect x="-34" y="504" width="688" height="22" fill="#b8844a" ${S}/>`;
  h += `<text x="40" y="240" font-family="Caveat, Montserrat, sans-serif" font-weight="700" font-size="64" fill="#f4f1e6">E = m · c²</text><text x="40" y="330" font-family="Montserrat, sans-serif" font-weight="700" font-size="48" fill="#f6d34a">H₂O → H₂ + O₂</text><path d="M60 400 Q200 340 330 410 T600 380" fill="none" stroke="#8fd0f0" stroke-width="6" stroke-linecap="round"/><path d="M60 440 L600 440" stroke="#f4f1e6" stroke-width="4" stroke-dasharray="14 12"/>`;
  // estante con frascos
  h += `<rect x="40" y="620" width="560" height="22" fill="#8a5a33" ${S}/><rect x="640" y="620" width="440" height="22" fill="#8a5a33" ${S}/>`;
  const frascos = ["#e8506a", "#f6d34a", "#6ad08c", "#8fc7f0", "#c58be8"];
  for (let k = 0; k < 8; k++) { const c = frascos[k % 5], x = 70 + k * 68; h += `<rect x="${x}" y="${566 + (k % 2) * 12}" width="46" height="${54 - (k % 2) * 12}" rx="8" fill="${c}" ${S}/><rect x="${x + 8}" y="${556 + (k % 2) * 12}" width="30" height="14" fill="#e8e2d0" ${S}/>`; }
  for (let k = 0; k < 5; k++) h += `<path d="M${690 + k * 80} 560 L${690 + k * 80} 600 L${660 + k * 80} 618 L${740 + k * 80} 618 L${710 + k * 80} 600 L${710 + k * 80} 560Z" fill="${frascos[(k + 2) % 5]}" ${S}/>`;
  // cartel (tabla periódica) y botiquín
  h += `<rect x="640" y="150" width="90" height="120" fill="#f4f1e6" ${S}/>` + [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${648 + c * 20}" y="${160 + r * 21}" width="16" height="16" fill="${frascos[(r + c) % 5]}"/>`).join("")).join("");
  // suelo ajedrezado
  h += `<rect x="${X0}" y="1300" width="${W}" height="900" fill="${suelo}" ${S}/>`;
  for (let f = 0; f < 6; f++) for (let c = -1; c < 12; c++) if ((f + c) % 2) h += `<rect x="${X0 + c * 140 + f * 6}" y="${1310 + f * f * 14 + f * 34}" width="140" height="${60 + f * 14}" fill="#aaa393"/>`;
  // mesas de laboratorio a los lados
  h += `<g transform="translate(-130 1000)"><rect x="0" y="0" width="520" height="40" fill="#e8e2d0" ${S}/><rect x="14" y="40" width="492" height="300" fill="#9aa4b4" ${S}/><rect x="40" y="70" width="200" height="250" fill="#7e8898" ${S}/><circle cx="360" cy="190" r="14" fill="#e8e2d0" ${S}/>` +
    `<path d="M80 -2 L80 -90 L40 -170 L40 -190 L120 -190 L120 -170 L80 -90" fill="#b8e8f6" ${S}/><path d="M50 -150 L110 -150" stroke="${TINTA}" stroke-width="3"/><rect x="48" y="-132" width="64" height="48" fill="#6ad08c" opacity=".9"/>` +
    `<circle cx="70" cy="-110" r="9" fill="#d5ffe0" ${S}/><circle cx="96" cy="-128" r="6" fill="#d5ffe0" ${S}/><circle cx="84" cy="-150" r="5" fill="#d5ffe0" ${S}/>` +
    `<path d="M230 -2 L230 -60 L200 -66 L262 -66 L232 -60" fill="#f6d34a" ${S}/><rect x="320" y="-120" width="150" height="120" rx="10" fill="#2c3342" ${S}/><path d="M334 -34 L366 -64 L396 -48 L430 -96 L458 -78" fill="none" stroke="#6ad08c" stroke-width="6" stroke-linecap="round"/></g>`;
  h += `<g transform="translate(790 1000)"><rect x="0" y="0" width="520" height="40" fill="#e8e2d0" ${S}/><rect x="14" y="40" width="492" height="300" fill="#9aa4b4" ${S}/>` +
    `<path d="M70 -2 L70 -30 Q40 -40 56 -66 L56 -150 L120 -150 L120 -66 Q136 -40 104 -30 L104 -2" fill="#d8c1f6" ${S}/><rect x="64" y="-64" width="46" height="36" fill="#c58be8" opacity=".95"/>` +
    `<g transform="translate(230 -8)"><rect x="0" y="-12" width="120" height="14" rx="5" fill="#2c3342" ${S}/><path d="M30 -12 L30 -120 Q80 -140 100 -80 L84 -80" fill="none" stroke="#59627a" stroke-width="22" stroke-linecap="round"/><rect x="42" y="-150" width="22" height="64" fill="#e8e2d0" ${S}/></g></g>`;
  // lámpara colgante
  h += `<path d="M380 0 L380 90" stroke="${TINTA}" stroke-width="5"/><path d="M300 150 Q380 60 460 150Z" fill="#e8e2d0" ${S}/><path d="M330 160 Q380 220 430 160" fill="#fff3b0" opacity=".5"/>`;
  g.innerHTML = h; return g;
};


/** Banco: cámara acorazada con puerta redonda, lingotes y fajos de billetes, suelo de mármol. */
DECORADOS.banco = ({ pared = "#8f7a52", nombre = "BANCO NACIONAL" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += `<rect x="${X0}" y="0" width="${W}" height="1380" fill="${pared}"/>`;
  for (let x = X0; x < X0 + W; x += 150) h += `<rect x="${x}" y="0" width="60" height="1380" fill="${claro(pared, 0.08)}"/>`;
  h += `<rect x="${X0}" y="80" width="${W}" height="70" fill="${oscuro(pared, 0.35)}" ${S}/><text x="540" y="132" font-family="Archivo Black, Montserrat, sans-serif" font-size="52" fill="#f6d34a" text-anchor="middle">${nombre}</text>`;
  // puerta de cámara acorazada
  h += `<circle cx="540" cy="680" r="330" fill="#7e8898" ${S}/><circle cx="540" cy="680" r="280" fill="#a9b3c2" ${S}/><circle cx="540" cy="680" r="190" fill="#8a94a3" ${S}/><circle cx="540" cy="680" r="70" fill="#d9b73a" ${S}/><path d="M540 610 L540 750 M470 680 L610 680" stroke="${TINTA}" stroke-width="12" stroke-linecap="round"/>`;
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; h += `<circle cx="${540 + Math.cos(a) * 310}" cy="${680 + Math.sin(a) * 310}" r="14" fill="#59627a" ${S}/>`; }
  h += `<rect x="540" y="520" width="46" height="26" fill="#c9302c" ${S}/><text x="540" y="945" font-family="Archivo Black, sans-serif" font-size="40" fill="${TINTA}" text-anchor="middle" opacity=".5">NO ABRIR</text>`;
  // lingotes y billetes a los lados
  const lingote = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-70 0 L70 0 L52 -46 L-52 -46Z" fill="#f2c81c" ${S}/><path d="M-52 -46 L52 -46" stroke="#fff3b0" stroke-width="8" opacity=".8"/></g>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) h += lingote(-20 + 80 * c - r * 40 + 70, 1320 - r * 50);
  for (let r = 0; r < 3; r++) for (let c = 0; c <= r; c++) h += lingote(960 + 90 * c - r * 45, 1330 - r * 50, 0.9);
  for (let k = 0; k < 3; k++) h += `<g transform="translate(${760 + k * 30} ${1270 - k * 48})"><rect x="-90" y="0" width="180" height="48" fill="#5fae6a" ${S}/><rect x="-90" y="14" width="180" height="20" fill="#f4f1e6" ${S}/><text x="0" y="31" font-family="Archivo Black, sans-serif" font-size="16" fill="${TINTA}" text-anchor="middle">$ $ $</text></g>`;
  h += `<rect x="${X0}" y="1380" width="${W}" height="1200" fill="#d9d2c0" ${S}/>`;
  for (let f = 0; f < 7; f++) for (let c = -1; c < 12; c++) if ((f + c) % 2) h += `<rect x="${X0 + c * 140 + f * 8}" y="${1390 + f * f * 14 + f * 34}" width="140" height="${60 + f * 14}" fill="#b1aa97"/>`;
  g.innerHTML = h; return g;
};

/** Cabina de una nave espacial: ventanal con la Tierra y estrellas, paneles con luces y asientos. */
DECORADOS.nave = ({ pared = "#3b4560" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += `<rect x="${X0}" y="0" width="${W}" height="1500" fill="${pared}"/>`;
  for (let x = X0; x < X0 + W; x += 120) h += `<path d="M${x} 0 L${x} 1500" stroke="${oscuro(pared, 0.3)}" stroke-width="4"/>`;
  h += `<rect x="90" y="150" width="900" height="720" rx="60" fill="#0a0d24" ${S}/>`;
  const r = azar(9); for (let k = 0; k < 90; k++) h += `<circle cx="${110 + r() * 860}" cy="${170 + r() * 680}" r="${1 + r() * 3}" fill="#fff" opacity="${0.5 + r() * 0.5}"/>`;
  h += `<circle cx="640" cy="720" r="300" fill="#2f6fd0" ${S}/><path d="M440 640 Q520 560 620 600 Q700 560 760 640 Q700 700 600 690 Q520 740 440 700Z M600 800 Q700 760 800 820 Q760 880 660 880Z" fill="#4faa5a" ${S}/><path d="M360 520 Q640 300 920 520" fill="none" stroke="#bfe2ff" stroke-width="10" opacity=".6"/>`;
  h += `<circle cx="250" cy="300" r="56" fill="#d8dde6" ${S}/><circle cx="232" cy="288" r="12" fill="#b4bcc9"/><circle cx="276" cy="322" r="8" fill="#b4bcc9"/>`;
  h += `<path d="M90 150 L990 150 M90 870 L990 870 M540 150 L540 870" stroke="${TINTA}" stroke-width="12"/>`;
  // paneles de control con luces
  h += `<rect x="${X0}" y="930" width="${W}" height="480" fill="#2a3148" ${S}/>`;
  const col = ["#e8506a", "#f6d34a", "#6ad08c", "#8fc7f0"];
  for (let c = 0; c < 15; c++) for (let f = 0; f < 3; f++) h += `<circle cx="${-120 + c * 100}" cy="${990 + f * 60}" r="14" fill="${col[(c + f) % 4]}" ${S}/>`;
  for (let k = 0; k < 4; k++) h += `<rect x="${60 + k * 270}" y="1160" width="220" height="150" rx="12" fill="#0d1230" ${S}/><path d="M${76 + k * 270} 1280 L${110 + k * 270} 1230 L${150 + k * 270} 1260 L${200 + k * 270} 1200 L${240 + k * 270} 1220" fill="none" stroke="#6ad08c" stroke-width="5" stroke-linecap="round"/>`;
  h += `<rect x="${X0}" y="1410" width="${W}" height="1000" fill="#59627a" ${S}/>`;
  for (let k = 0; k < 8; k++) h += `<path d="M${X0 + k * 220} 1420 L${X0 + k * 220 - 80} 2400" stroke="#434b62" stroke-width="5"/>`;
  g.innerHTML = h; return g;
};

/** Consulta de hospital: camilla, monitor del corazón, vitrina, cartel de la vista y suelo de baldosas. */
DECORADOS.consulta = ({ pared = "#a9dbe4" } = {}) => {
  const g = el("g"); let h = ""; const X0 = -210, W = 1500;
  h += `<rect x="${X0}" y="0" width="${W}" height="1360" fill="${pared}"/><rect x="${X0}" y="780" width="${W}" height="580" fill="${claro(pared, 0.35)}" ${S}/>`;
  h += `<rect x="30" y="130" width="360" height="450" fill="#f4f1e6" ${S}/>` + ["E", "F P", "T O Z", "L P E D", "P E C F D"].map((s, k) => `<text x="210" y="${210 + k * 76}" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="${100 - k * 17}" fill="${TINTA}">${s}</text>`).join("");
  h += `<rect x="460" y="150" width="240" height="400" fill="#f4f1e6" ${S}/><path d="M580 190 Q520 250 580 300 Q640 250 580 190Z" fill="#c9302c" ${S}/><path d="M545 380 L615 380 M580 345 L580 415" stroke="#c9302c" stroke-width="18" stroke-linecap="round"/><rect x="480" y="450" width="200" height="14" fill="${TINTA}" opacity=".5"/>`;
  h += `<rect x="780" y="120" width="260" height="420" fill="#fff" ${S}/><rect x="800" y="150" width="220" height="150" fill="#2c3342" ${S}/><path d="M810 240 L850 240 L870 190 L900 280 L925 220 L1010 220" fill="none" stroke="#6ad08c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="830" cy="350" r="22" fill="#c9302c" ${S}/><circle cx="900" cy="350" r="22" fill="#f6d34a" ${S}/><circle cx="970" cy="350" r="22" fill="#6ad08c" ${S}/><text x="910" y="470" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="70" fill="#c9302c">72</text>`;
  h += `<g transform="translate(40 960)"><rect x="0" y="0" width="520" height="40" rx="10" fill="#e8e2d0" ${S}/><rect x="40" y="40" width="440" height="30" fill="#9aa4b4" ${S}/><rect x="60" y="70" width="24" height="200" fill="#59627a" ${S}/><rect x="436" y="70" width="24" height="200" fill="#59627a" ${S}/><circle cx="72" cy="290" r="26" fill="${TINTA}"/><circle cx="448" cy="290" r="26" fill="${TINTA}"/><path d="M0 0 Q40 -80 140 -60 L140 0Z" fill="#fff" ${S}/></g>`;
  h += `<g transform="translate(760 880)"><rect x="0" y="0" width="300" height="420" fill="#c8d4dc" ${S}/><rect x="20" y="20" width="260" height="170" fill="#e8f4fa" ${S}/><rect x="20" y="210" width="260" height="170" fill="#e8f4fa" ${S}/>` + [0, 1, 2, 3].map((k) => `<rect x="${40 + k * 56}" y="${150 - (k % 2) * 30}" width="32" height="${40 + (k % 2) * 30}" rx="6" fill="${["#e8506a", "#6ad08c", "#f6d34a", "#8fc7f0"][k]}" ${S}/>`).join("") + `</g>`;
  h += `<rect x="${X0}" y="1360" width="${W}" height="1200" fill="#e8f1f4" ${S}/>`;
  for (let f = 0; f < 7; f++) for (let c = -1; c < 12; c++) if ((f + c) % 2) h += `<rect x="${X0 + c * 140 + f * 8}" y="${1370 + f * f * 14 + f * 34}" width="140" height="${60 + f * 14}" fill="#c3d6dc"/>`;
  g.innerHTML = h; return g;
};


// ───────────────────── más lugares para contar historias reales (21/12) ─────────────────────
// Ayudas: fondo de interior (pared + suelo), exterior (cielo + tierra), mueble y texto. Suelo a y≈1360 (personajes como siempre).
const R2 = (x, y, w, h, f, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${S} ${extra}/>`;
const C2 = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/>`;
const P2 = (d, f) => `<path d="${d}" fill="${f}" ${S}/>`;
const T2 = (x, y, t, tam = 46, f = TINTA) => `<text x="${x}" y="${y}" font-family="Archivo Black, Montserrat, sans-serif" font-size="${tam}" fill="${f}" text-anchor="middle">${t}</text>`;
const X0L = -210, WL = 1500;
const interior = (pared, suelo) => { let h = `<rect x="${X0L}" y="0" width="${WL}" height="1360" fill="${pared}"/>`; for (let x = X0L; x < X0L + WL; x += 120) h += `<rect x="${x}" y="0" width="44" height="1360" fill="${claro(pared, 0.07)}"/>`; h += R2(X0L, 1360, WL, 1200, suelo); for (let k = 1; k < 7; k++) h += `<path d="M${X0L} ${1360 + k * k * 14 + 20} L${X0L + WL} ${1360 + k * k * 14 + 20}" stroke="${oscuro(suelo, 0.25)}" stroke-width="${2 + k * 0.7}"/>`; return h; };
const exterior = (a, b, tierra) => `<defs><linearGradient id="ext${a.slice(1)}${tierra.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="${X0L}" y="0" width="${WL}" height="1360" fill="url(#ext${a.slice(1)}${tierra.slice(1)})"/>` + R2(X0L, 1240, WL, 1400, tierra);
const lugar = (html) => { const g = el("g"); g.innerHTML = html; return g; };

DECORADOS.salon = ({ pared = "#c98f6a" } = {}) => { let h = interior(pared, "#9a6a44"); h += R2(60, 300, 330, 420, "#8fc1e8") + P2("M225 300 L225 720 M60 510 L390 510", "none") + P2("M20 270 L100 270 Q80 540 110 760 L20 760Z", "#b8413a") + P2("M430 270 L350 270 Q370 540 340 760 L430 760Z", "#b8413a"); h += R2(640, 380, 300, 220, "#f4ead6") + P2("M660 580 L740 470 L800 540 L850 500 L920 580Z", "#5fae6a") + C2(880, 440, 28, "#f6d34a"); h += R2(470, 1000, 620, 260, "#3f6f8f") + R2(440, 1130, 680, 160, "#4a7fa3") + R2(420, 1060, 90, 260, "#36617d") + R2(1060, 1060, 90, 260, "#36617d"); h += R2(-60, 1080, 300, 220, "#6b4a2a") + R2(-40, 850, 260, 210, "#2a2530") + R2(-20, 870, 220, 170, "#7ec4e8") + R2(1180, 700, 24, 600, "#59627a") + P2("M1130 700 L1254 700 L1230 590 L1154 590Z", "#f6d34a"); return lugar(h); };
DECORADOS.dormitorio = ({ pared = "#5f6f9f" } = {}) => { let h = interior(pared, "#7a5136"); h += R2(700, 240, 300, 380, "#1c2450") + C2(910, 320, 44, "#fff3c0") + P2("M850 240 L850 620 M700 430 L1000 430", "none") + R2(120, 340, 220, 300, "#e9a23b") + T2(230, 510, "★", 130, "#fff"); h += R2(-80, 900, 70, 480, "#6b3f2a") + R2(-20, 1120, 760, 180, "#f4f6f8") + P2("M180 1110 Q460 1040 740 1120 L740 1300 L180 1300Z", "#c9302c") + R2(10, 1060, 190, 90, "#fff") + R2(720, 1040, 60, 340, "#6b3f2a") + R2(900, 1100, 230, 260, "#8a5a33") + P2("M970 1100 L1060 1100 L1040 1000 L990 1000Z", "#f6d34a") + R2(920, 1170, 190, 60, "#a8743e"); return lugar(h); };
DECORADOS.cocina = ({ pared = "#bfe0d0" } = {}) => { let h = interior(pared, "#d9c9a8"); for (let x = -200; x < 1290; x += 90) for (let y = 700; y < 1000; y += 90) h += R2(x, y, 90, 90, "#eef5f1"); for (const x of [-150, 130, 690, 970]) h += R2(x, 220, 260, 340, "#e8a85a") + C2(x + 220, 390, 14, "#f4f1e6"); h += R2(420, 260, 240, 280, "#8fc1e8") + P2("M540 260 L540 540 M420 400 L660 400", "none"); h += R2(-210, 1000, 1500, 60, "#6b4a2a") + R2(-210, 1060, 1500, 320, "#e8a85a"); for (let x = -180; x < 1250; x += 250) h += R2(x, 1095, 210, 250, "#d8964a") + C2(x + 105, 1130, 14, "#f4f1e6"); h += R2(60, 900, 200, 100, "#59627a") + P2("M90 900 Q90 800 170 800 Q250 800 250 900Z", "#c9302c") + R2(900, 830, 130, 170, "#c9ccd6") + C2(965, 880, 26, "#2a2530") + C2(380, 965, 34, "#c9302c") + C2(450, 965, 34, "#f6d34a"); return lugar(h); };
DECORADOS.aula = ({ pared = "#e6cf9a", pizarra = "2 + 2 = 5" } = {}) => { let h = interior(pared, "#a8743e"); h += R2(120, 260, 840, 520, "#7a5136") + R2(146, 286, 788, 468, "#2f6b4f") + T2(540, 540, pizarra, 90, "#f4f6f8") + R2(300, 780, 480, 26, "#6b4a2a"); h += C2(1110, 300, 74, "#fff") + P2("M1110 300 L1110 250 M1110 300 L1146 318", "none"); for (const [x, y, k] of [[-120, 1150, 1], [330, 1210, 1], [780, 1150, 1]]) h += R2(x, y, 320, 40, "#c9944f") + R2(x + 20, y + 40, 22, 190, "#59627a") + R2(x + 278, y + 40, 22, 190, "#59627a") + R2(x + 60, y - 34, 110, 34, "#c9302c"); return lugar(h); };
DECORADOS.fabrica = ({ pared = "#8a93a0", nombre = "FÁBRICA" } = {}) => { let h = interior(pared, "#6a6f7a"); h += R2(230, 110, 620, 100, "#2a2530") + T2(540, 182, nombre, 62, "#f6d34a"); for (const x of [-120, 200, 720, 1040]) h += R2(x, 300, 220, 260, "#9cc7e8") + P2(`M${x + 110} 300 L${x + 110} 560 M${x} 430 L${x + 220} 430`, "none"); h += P2("M-210 700 L1290 700 L1290 750 L-210 750Z", "#c9302c") + R2(120, 750, 70, 300, "#59627a") + R2(890, 750, 70, 300, "#59627a"); h += R2(-210, 1080, 1500, 90, "#2a2530"); for (let x = -160; x < 1260; x += 130) h += C2(x, 1215, 45, "#59627a"); for (const x of [-60, 280, 700, 1010]) h += R2(x, 960, 170, 120, "#c9944f") + R2(x + 65, 960, 40, 120, "#a8743e"); for (const [x, y, r] of [[60, 870, 80], [1110, 860, 60]]) h += C2(x, y, r, "#f2c81c") + C2(x, y, r * 0.35, "#2a2530"); return lugar(h); };
DECORADOS.tienda = ({ pared = "#f0d9b5", nombre = "SUPERMERCADO" } = {}) => { let h = interior(pared, "#d9d2c0"); h += R2(150, 100, 780, 110, "#c9302c") + T2(540, 176, nombre, 60, "#fff"); const cols = ["#c9302c", "#f6d34a", "#3f7fb5", "#5fae6a", "#e8506a", "#e9a23b"]; for (const y of [440, 680, 920, 1160]) { h += R2(-210, y, 1500, 34, "#8a5a33"); let x = -190, i = y; while (x < 1270) { const w = 50 + (i * 7) % 46, al = 90 + (i * 13) % 80; h += R2(x, y - al, w, al, cols[i % 6]) + R2(x + 8, y - al * 0.65, w - 16, 26, "#fff"); x += w + 14; i += 5; } } return lugar(h); };
DECORADOS.carcel = ({ pared = "#8b8f96" } = {}) => { let h = `<rect x="${X0L}" y="0" width="${WL}" height="1360" fill="${pared}"/>`; for (let f = 0; f < 14; f++) for (let c = 0; c < 9; c++) h += R2(X0L + c * 180 - (f % 2) * 90, f * 100, 180, 100, f % 3 === c % 3 ? oscuro(pared, 0.08) : pared); h += R2(X0L, 1360, WL, 1200, "#5e606c") + R2(420, 260, 240, 220, "#8fc1e8"); for (let x = 460; x < 660; x += 50) h += R2(x, 260, 16, 220, "#2a2530"); h += R2(-100, 1140, 480, 60, "#59627a") + R2(-80, 1090, 420, 60, "#e8e2d0") + R2(-80, 1200, 30, 180, "#2a2530") + R2(330, 1200, 30, 180, "#2a2530"); for (const k of [0, 1, 2, 3, 4]) h += P2(`M${800 + k * 30} 700 L${800 + k * 30} 790`, "none"); h += P2("M785 780 L945 710", "none"); for (let x = -180; x < 1290; x += 300) h += R2(x, -20, 24, 1420, "#3a3f4a", `opacity=".85"`); return lugar(h); };
DECORADOS.tribunal = ({ pared = "#7a4a32" } = {}) => { let h = interior(pared, "#a8743e"); h += C2(540, 320, 150, "#d9b73a") + T2(540, 370, "⚖", 160); for (const x of [-120, 180, 900, 1200]) h += R2(x - 45, 200, 90, 1160, "#e8e2d0") + R2(x - 65, 180, 130, 40, "#d9d2c0"); h += R2(250, 800, 580, 70, "#5a3320") + R2(280, 870, 520, 430, "#6b3f2a") + R2(330, 930, 420, 300, "#7a4a32") + R2(690, 730, 110, 44, "#8a5a33") + R2(730, 774, 30, 40, "#8a5a33"); return lugar(h); };
DECORADOS.puerto = ({ nombre = "NORTE" } = {}) => { let h = exterior("#5fb0e0", "#dff1ff", "#2f7fa8"); h += NUBE(200, 260) + NUBE(880, 420, 0.8); h += P2("M120 1000 L1000 1000 L900 1200 L220 1200Z", "#2a2f3c") + P2("M150 1050 L970 1050", "none") + R2(330, 820, 420, 180, "#f4f1e6") + R2(470, 640, 130, 180, "#c9302c") + R2(470, 640, 130, 44, "#2a2530"); for (let x = 370; x < 730; x += 90) h += C2(x, 900, 26, "#8fc1e8"); h += T2(560, 1140, nombre, 56, "#f4f1e6"); h += R2(-210, 1360, 1500, 1200, "#a8743e"); for (let x = -200; x < 1290; x += 110) h += P2(`M${x} 1360 L${x - 60} 2200`, "none"); for (const x of [-80, 1120]) h += R2(x, 1250, 70, 160, "#5a3320"); return lugar(h); };
DECORADOS.desierto = () => { let h = exterior("#f59a4a", "#ffe3a0", "#e3b86c"); h += C2(820, 340, 120, "#fff0a8") + P2("M-210 1240 Q120 900 520 1240Z", "#d9a24f") + P2("M300 1240 Q820 860 1290 1240Z", "#c98f3f"); h += R2(80, 1040, 60, 320, "#3f8f5a") + R2(10, 1100, 50, 130, "#3f8f5a") + R2(10, 1190, 80, 40, "#3f8f5a") + R2(160, 1070, 50, 120, "#3f8f5a") + R2(130, 1150, 80, 40, "#3f8f5a"); h += P2("M950 1320 q40 -60 90 -10 q30 30 -20 40 q-60 20 -70 -30Z", "#e8e2d0"); return lugar(h); };
DECORADOS.bosque = ({ noche = false } = {}) => { let h = exterior(noche ? "#0f1a3a" : "#8fd0f0", noche ? "#2a3a66" : "#e8f8d8", noche ? "#24402f" : "#5f9a48"); if (noche) h += C2(860, 260, 70, "#fff3c0"); for (const [x, y, k] of [[-100, 1180, 1.2], [140, 1140, 0.9], [360, 1120, 0.7], [700, 1125, 0.75], [930, 1150, 1], [1170, 1190, 1.25]]) { const v = noche ? "#1f4a3a" : "#2f7a4a"; h += R2(x - 22 * k, y, 44 * k, 150 * k, "#6b4430") + P2(`M${x} ${y - 560 * k} L${x - 130 * k} ${y - 300 * k} L${x + 130 * k} ${y - 300 * k}Z`, v) + P2(`M${x} ${y - 420 * k} L${x - 170 * k} ${y - 130 * k} L${x + 170 * k} ${y - 130 * k}Z`, v) + P2(`M${x} ${y - 270 * k} L${x - 210 * k} ${y + 30 * k} L${x + 210 * k} ${y + 30 * k}Z`, v); } return lugar(h); };
DECORADOS.nieve = () => { let h = exterior("#3a5a9f", "#f3c8c0", "#eef1ff"); h += P2("M-260 1250 L180 520 L620 1250Z", "#6f7fb8") + P2("M92 666 L180 520 L268 666 L220 640 L180 690 L140 640Z", "#fff") + P2("M420 1250 L880 420 L1340 1250Z", "#5f6fa8") + P2("M775 610 L880 420 L985 610 L925 575 L880 640 L830 575Z", "#fff"); for (let i = 0; i < 90; i++) h += `<circle cx="${-200 + (i * 173) % 1480}" cy="${60 + (i * 311) % 1500}" r="${4 + (i % 4) * 2}" fill="#fff"/>`; return lugar(h); };
DECORADOS.mina = () => { let h = `<rect x="${X0L}" y="0" width="${WL}" height="2560" fill="#4a3428"/>`; for (let i = 0; i < 60; i++) h += C2(-200 + (i * 197) % 1480, 40 + (i * 331) % 1300, 26 + (i % 5) * 14, i % 9 === 0 ? "#f2c81c" : "#5a4032"); h += P2("M40 1360 Q40 420 540 420 Q1040 420 1040 1360Z", "#241a18") + R2(40, 700, 50, 660, "#8a5a33") + R2(990, 700, 50, 660, "#8a5a33") + R2(10, 660, 1060, 56, "#8a5a33"); h += R2(-210, 1360, 1500, 1200, "#6b4a35") + P2("M300 1360 L140 2200 M780 1360 L940 2200", "none"); for (let y = 1400; y < 2000; y += 90) h += R2(540 - 260 - (y - 1400) * 0.2, y, 520 + (y - 1400) * 0.4, 22, "#8a5a33"); h += C2(540, 540, 40, "#fff3a0"); return lugar(h); };
DECORADOS.aeropuerto = ({ puerta = "PUERTA 7" } = {}) => { let h = interior("#cfd8e3", "#8a93a8"); h += R2(-150, 250, 1380, 700, "#8fc7f0") + NUBE(240, 420, 0.8) + P2("M180 700 Q230 640 380 645 L720 650 L860 520 L920 520 L850 660 L980 680 Q1000 720 940 735 L380 745 Q230 750 180 700Z", "#f4f6f8") + P2("M460 700 L640 860 L720 860 L640 700Z", "#c9d4e0"); for (let x = -150; x < 1240; x += 276) h += R2(x, 250, 20, 700, "#59627a"); h += R2(340, 110, 400, 100, "#2a2530") + T2(540, 180, puerta, 56, "#f6d34a"); for (let x = -120; x < 1200; x += 190) h += R2(x, 1140, 160, 130, "#3f5f9f") + R2(x, 1270, 160, 40, "#2f4a80") + R2(x + 70, 1310, 20, 80, "#2a2530"); return lugar(h); };
DECORADOS.estadio = ({ marcador = "0 - 0" } = {}) => { let h = exterior("#1a2a5a", "#5f7fc0", "#3f9a4a"); const cols = ["#c9302c", "#f6d34a", "#f4f6f8", "#3f7fb5", "#e9a23b"]; for (let f = 0; f < 9; f++) { h += R2(-210, 600 + f * 70, 1500, 70, f % 2 ? "#59627a" : "#4a5268"); for (let c = 0; c < 26; c++) h += `<circle cx="${-190 + c * 58 + (f % 2) * 28}" cy="${628 + f * 70}" r="22" fill="${cols[(c * 3 + f) % 5]}" ${S}/>`; } h += R2(330, 220, 420, 200, "#101018") + T2(540, 355, marcador, 100, "#f6d34a"); for (const x of [-60, 1140]) h += R2(x - 14, 180, 28, 420, "#c9ccd6") + R2(x - 80, 90, 160, 110, "#fff3c0"); h += `<path d="M-210 1500 L1290 1500" stroke="#fff" stroke-width="12"/><ellipse cx="540" cy="1720" rx="380" ry="150" fill="none" stroke="#fff" stroke-width="12"/>`; return lugar(h); };

export { mapa };
