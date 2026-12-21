// LUZ: día → atardecer → noche. claves = [[t, "dia"|"tarde"|"noche"], …]; entre claves se mezcla.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js";
const MOMENTOS = {
  dia:   { arriba: "#3f8fe0", abajo: "#cfeaff", niebla: "#d7e9fb", sol: "#fff4d6", i: 2.3, cielo: "#d8ecff", suelo: "#9a9ab8", amb: 1.25, noche: 0 },
  tarde: { arriba: "#34397a", abajo: "#ffac8a", niebla: "#e6abac", sol: "#ffb47a", i: 2.3, cielo: "#bcc4ff", suelo: "#7a5670", amb: 1.15, noche: .45 },
  interior: { arriba: "#2a2433", abajo: "#4a3f52", niebla: "#4a3f52", sol: "#ffe6c4", i: 1.9, cielo: "#f0e2ff", suelo: "#6a5668", amb: 1.35, noche: .3 },
  espacio: { arriba: "#02030f", abajo: "#10143a", niebla: "#10143a", sol: "#ffffff", i: 2.2, cielo: "#8fa0e0", suelo: "#20203a", amb: .9, noche: 1 },
  noche: { arriba: "#0b1033", abajo: "#35427a", niebla: "#2b3566", sol: "#b6c6ff", i: 1.5, cielo: "#93a4ea", suelo: "#3d3666", amb: 1.35, noche: 1 },
};
export function crearLuz(escena, claves) {
  const sol = new THREE.DirectionalLight(0xffffff, 2); sol.position.set(-14, 18, 12); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, far: 90 }); sol.shadow.bias = -0.0005; escena.add(sol);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); escena.add(hemi);
  const cv = document.createElement("canvas"); cv.width = 4; cv.height = 256; const x = cv.getContext("2d");
  const fondo = new THREE.CanvasTexture(cv); fondo.colorSpace = THREE.SRGBColorSpace; escena.background = fondo; escena.fog = new THREE.Fog(0xffffff, 26, 110);
  const a = new THREE.Color(), b = new THREE.Color();
  const mez = (p, q, k) => "#" + a.set(p).lerp(b.set(q), k).getHexString();
  escena.add(sol.target);
  // centro = el lugar que se está viendo: el sol (y sus sombras) van con él
  return (t, centro = [0, 0, 0]) => {
    sol.position.set(centro[0] - 14, 18, 12); sol.target.position.set(centro[0], 0, -4);
    let i = 0; while (i < claves.length - 1 && t >= claves[i + 1][0]) i++;
    const [t0, m0] = claves[i], [t1, m1] = claves[Math.min(i + 1, claves.length - 1)];
    const k = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 0, p = MOMENTOS[m0], q = MOMENTOS[m1];
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, mez(p.arriba, q.arriba, k)); g.addColorStop(.62, mez(p.abajo, q.abajo, k)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); fondo.needsUpdate = true;
    escena.fog.color.set(mez(p.niebla, q.niebla, k)); sol.color.set(mez(p.sol, q.sol, k)); sol.intensity = p.i + (q.i - p.i) * k;
    hemi.color.set(mez(p.cielo, q.cielo, k)); hemi.groundColor.set(mez(p.suelo, q.suelo, k)); hemi.intensity = p.amb + (q.amb - p.amb) * k;
    return { noche: p.noche + (q.noche - p.noche) * k };
  };
}
