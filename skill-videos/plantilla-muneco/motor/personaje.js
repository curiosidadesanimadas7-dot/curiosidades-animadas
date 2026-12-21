// MUÑECO: cabeza redonda blanca, contorno negro, dibujado en un canvas y puesto como cartel dentro del mundo 3D.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js";
const T = "#1c1420", PIEL = "#fffaf4";

export function crearMuneco({ alto = 3, ropa = "#3b5bdb", rayas = false, corbata = null, delantal = null, pelo = null, sombrero = null, color = "#d9362b", bigote = false, gafas = false, barba = null } = {}) {
  const cv = document.createElement("canvas"); cv.width = 920; cv.height = 1480;
  const c = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grupo = new THREE.Group();
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(alto * 920 / 1480, alto), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.25, fog: false, toneMapped: false }));
  plano.position.y = alto / 2 - alto * 0.02; grupo.add(plano);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(alto * 0.2, 24), new THREE.MeshBasicMaterial({ color: 0x14102a, transparent: true, opacity: 0.28 }));
  sombra.rotation.x = -Math.PI / 2; sombra.scale.y = 0.45; sombra.position.y = 0.03; grupo.add(sombra);

  const trazo = (d, w = 9, col = T) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); };
  const forma = (d, fill, w = 9) => { const p = new Path2D(d); c.fillStyle = fill; c.fill(p); if (w) { c.lineWidth = w; c.strokeStyle = T; c.stroke(p); } };
  const circ = (x, y, r, fill, w = 9) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = T; c.stroke(); } };

  function cara(k, boca, parpado) {
    const ojo = (x, y, r = 11) => { if (parpado) trazo(`M${x - 13} ${y} H${x + 13}`); else circ(x, y, r, T, 0); };
    const abre = (ancho, alt) => forma(`M${-ancho} 34 Q0 ${34 + alt} ${ancho} 34Z`, "#8a2438");
    if (k === "susto" || k === "sorpresa") { for (const x of [-38, 38]) { circ(x, 0, 27, "#fff", 7); ojo(x, 0, 7); } trazo("M-62 -46 L-22 -54 M22 -54 L62 -46"); forma(`M-20 58 a20 ${24 + boca * 10} 0 1 0 40 0 a20 ${24 + boca * 10} 0 1 0 -40 0Z`, "#8a2438"); return; }
    if (k === "enfado") { ojo(-36, 8); ojo(36, 8); trazo("M-64 -34 L-14 -10 M14 -10 L64 -34", 13); forma("M-40 42 H40 V72 H-40Z", "#fff"); trazo("M-13 44 V70 M13 44 V70", 5); return; }
    if (k === "pillo") { trazo("M-58 -4 H-18 M18 -4 H58"); ojo(-32, 8, 9); ojo(44, 8, 9); trazo("M-62 -30 L-18 -30 M18 -44 L62 -54"); trazo("M-30 50 Q14 66 46 34"); return; }
    if (k === "triste") { ojo(-36, 6); ojo(36, 6); trazo("M-62 -22 L-20 -42 M20 -42 L62 -22"); trazo("M-34 62 Q0 36 34 62"); return; }
    if (k === "risa") { trazo("M-56 4 Q-38 -20 -20 4 M20 4 Q38 -20 56 4", 11); abre(48, 80); return; }
    ojo(-38, 0); ojo(38, 0); trazo("M-60 -36 Q-40 -48 -20 -38 M20 -38 Q40 -48 60 -36");
    if (boca > 0.08) abre(42, 6 + 60 * boca); else if (k === "serio") trazo("M-28 48 H28"); else trazo("M-34 40 Q0 62 34 40");
  }
  // POSES: posición de las dos manos [izqX, izqY, derX, derY]
  const POSES = { abajo: [-116, 232, 116, 232], saludo: [-116, 232, 140, 80], arriba: [-140, 20, 140, 20], senalar: [-116, 232, 205, 120], pensar: [-116, 232, 46, 112], caderas: [-74, 205, 74, 205] };

  function sombreros(t) {
    if (!sombrero) { if (pelo) forma("M-122 -6 C-140 -160 140 -160 122 -6 C104 -70 60 -92 26 -78 C-6 -112 -92 -90 -122 -6Z", pelo); return; }
    if (pelo) forma("M-120 -20 Q-140 40 -108 66 Q-100 10 -96 -30Z M120 -20 Q140 40 108 66 Q100 10 96 -30Z", pelo);
    if (sombrero === "gorra") { forma("M-118 -50 C-124 -176 124 -176 118 -50Z", color); forma("M-134 -62 H134 V-34 Q0 -58 -134 -34Z", "#14151f"); circ(0, -112, 20, "#f2c81c", 6); }
    else if (sombrero === "casco") { forma("M-134 -44 C-134 -190 134 -190 134 -44Z", color); forma("M-150 -58 H150 V-32 H-150Z", color); }
    else if (sombrero === "chistera") { forma("M-80 -230 H80 V-78 H-80Z", color); forma("M-80 -122 H80 V-96 H-80Z", "#c9302c", 0); forma("M-134 -90 H134 V-66 H-134Z", color); }
    else if (sombrero === "cocinero") { forma("M-82 -90 V-150 Q-150 -170 -100 -222 Q-60 -262 -10 -228 Q40 -276 90 -224 Q146 -186 82 -150 V-90Z", "#ffffff"); }
    else { c.save(); c.translate(0, -48); forma("M-122 -34 C-120 -176 120 -176 122 -34Z", color); forma("M-132 -62 H132 q14 22 0 44 H-132 q-14 -22 0 -44Z", "#f4efe4"); circ(Math.sin(t * 3) * 6, -168, 34, "#f4efe4"); c.restore(); }
  }

  function dibuja(t, { cara: k = "feliz", habla = 0, pose = "abajo", anda = 0 } = {}) {
    c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 460, 740); c.translate(230, 340); c.lineCap = "round"; c.lineJoin = "round";
    const resp = Math.sin(t * 2.4) * 3, paso = Math.sin(t * 9) * 26 * anda, bal = Math.sin(t * 2.1) * 8;
    trazo(`M-28 250 L${-38 + paso} 370 h-30`, 22); trazo(`M28 250 L${38 - paso} 370 h30`, 22);
    const P = POSES[pose] || POSES.abajo, sal = pose === "saludo" || pose === "arriba" ? Math.sin(t * 9) * 14 : 0;
    const ix = P[0] - bal, iy = P[1], dx = P[2] + bal + sal, dy = P[3];
    trazo(`M-52 135 Q${(ix - 52) / 2 - 36} ${(135 + iy) / 2} ${ix} ${iy}`, 22); trazo(`M52 135 Q${(dx + 52) / 2 + 36} ${(135 + dy) / 2 + 14} ${dx} ${dy}`, 22);
    forma("M-60 108 H60 L68 268 H-68Z", ropa);
    if (rayas) trazo("M-54 130 H54 M-58 170 H58 M-62 210 H62", 14, "#f4efe4");
    if (delantal) forma("M-34 130 H34 L48 262 H-48Z", delantal, 6);
    if (corbata) { forma("M-30 108 L0 150 L30 108Z", "#ffffff", 6); forma("M-11 128 H11 L18 210 L0 232 L-18 210Z", corbata, 6); }
    circ(ix, iy + 6, 22, PIEL); circ(dx, dy, 22, PIEL);
    c.save(); c.translate(0, resp + Math.sin(t * 13) * 3 * habla); c.rotate(Math.sin(t * 1.7) * 0.035 + Math.sin(t * 7) * 0.025 * habla);
    circ(0, 0, 118, PIEL);
    if (barba) forma("M-112 36 C-100 168 100 168 112 36 C70 70 34 30 0 30 C-34 30 -70 70 -112 36Z", barba);
    cara(k, habla * Math.abs(Math.sin(t * 17)), (t % 3.1) > 2.98);
    if (bigote) forma("M0 22 C-30 6 -62 22 -70 44 C-42 40 -20 46 0 32 C20 46 42 40 70 44 C62 22 30 6 0 22Z", barba || pelo || "#5a3426", 6);
    if (gafas) { for (const x of [-40, 40]) { c.beginPath(); c.arc(x, 2, 34, 0, 7); c.lineWidth = 9; c.strokeStyle = T; c.stroke(); } trazo("M-6 0 H6"); }
    sombreros(t);
    c.restore(); tex.needsUpdate = true;
  }
  return { grupo, dibuja, mirarA(camara) { plano.rotation.y = Math.atan2(camara.position.x - grupo.position.x, camara.position.z - grupo.position.z); } };
}
