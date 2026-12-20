// Fotos REALES de la historia, sacadas de Wikimedia Commons. Solo licencias libres (dominio público, CC0 o CC BY).
//   node fotos.mjs "lo que buscas" [cuantas=3]   → assets/fotos/foto-N.jpg + assets/fotos/fotos.json  (desde la carpeta del vídeo)
//   node fotos.mjs --creditos                    → añade a resumen.json los créditos de las fotos que usa index.html
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
const DIR = "assets/fotos", LISTA = `${DIR}/fotos.json`;
const UA = { "User-Agent": "generador-de-videos/1.0 (uso educativo)" };
const leer = () => (existsSync(LISTA) ? JSON.parse(readFileSync(LISTA, "utf8")) : []);
const limpio = (s) => String(s ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 90);

if (process.argv[2] === "--creditos") {
  if (!existsSync("resumen.json") || !existsSync("index.html")) process.exit(0);
  const html = readFileSync("index.html", "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const usadas = leer().filter((f) => html.includes(f.archivo));
  if (!usadas.length) process.exit(0);
  const r = JSON.parse(readFileSync("resumen.json", "utf8"));
  if (!String(r.descripcion).includes("Fotos:")) {
    r.descripcion = `${String(r.descripcion).trim()}\n\nFotos: ${usadas.map((f) => `${f.autor || "desconocido"} (${f.licencia}), ${f.pagina}`).join(" · ")}`;
    writeFileSync("resumen.json", JSON.stringify(r, null, 2));
  }
  console.log(`créditos de ${usadas.length} foto(s) añadidos a la descripción`);
  process.exit(0);
}

const q = process.argv[2], cuantas = Math.min(Number(process.argv[3] ?? 3) || 3, 5);
if (!q) { console.error('Uso: node fotos.mjs "lo que buscas" [cuantas]'); process.exit(1); }
const url = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({
  action: "query", format: "json", generator: "search", gsrsearch: `${q} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "25",
  prop: "imageinfo", iiprop: "url|extmetadata|mime|size", iiurlwidth: "960",
});
let j = null;
for (let k = 0; k < 3 && !j; k++) {
  const r = await fetch(url, { headers: UA }).catch(() => null), t = r ? await r.text() : "";
  try { j = JSON.parse(t); } catch { await new Promise((ok) => setTimeout(ok, 8000 * (k + 1))); }
}
if (!j) { console.log("Wikimedia no contesta ahora (demasiadas peticiones). Sigue sin foto."); process.exit(0); }
const paginas = Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index);
mkdirSync(DIR, { recursive: true });
const lista = leer(); let n = 0;
for (const p of paginas) {
  if (n >= cuantas) break;
  const i = p.imageinfo?.[0]; if (!i || !/jpeg|png/.test(i.mime) || (i.width ?? 0) < 500) continue;
  const m = i.extmetadata ?? {}; const lic = limpio(m.LicenseShortName?.value);
  if (!/^(public domain|cc0|cc by [0-9.]+)/i.test(lic)) continue;   // fuera SA, NC y ND
  if (lista.some((f) => f.pagina === i.descriptionurl)) continue;
  const res = await fetch(i.thumburl ?? i.url, { headers: UA }); if (!res.ok) continue;
  const archivo = `${DIR}/foto-${lista.length + 1}.${i.mime.includes("png") ? "png" : "jpg"}`;
  writeFileSync(archivo, Buffer.from(await res.arrayBuffer()));
  lista.push({ archivo, titulo: limpio(p.title.replace(/^File:/, "")), autor: limpio(m.Artist?.value), licencia: lic, pagina: i.descriptionurl, buscado: q });
  n++; console.log(`${archivo} · ${lic} · ${limpio(p.title)}`);
}
writeFileSync(LISTA, JSON.stringify(lista, null, 2));
if (!n) console.log("No hay fotos libres para eso. Prueba con otro nombre (en inglés suele haber más) o sigue sin foto.");
