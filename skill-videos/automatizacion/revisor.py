#!/usr/bin/env python3
"""Revisa video.mp4 con Gemini (mira y escucha). Si hay fallos graves escribe critica.md y sale con 10.
Sale con 0 si está bien o si no se puede revisar (nunca bloquea el vídeo).   python3 revisor.py carpeta-del-proyecto"""
import json, os, sys, time, urllib.request
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

def pide(url, data=None, headers=None, method=None):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers or {}, method=method), timeout=300))

def main():
    carpeta = sys.argv[1]
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    video = os.path.join(carpeta, "video.mp4")
    if not key or not os.path.exists(video):
        print("revisor: sin clave o sin vídeo, no reviso."); return 0
    base = "https://generativelanguage.googleapis.com"
    f = pide(f"{base}/upload/v1beta/files?key={key}", open(video, "rb").read(),
             {"X-Goog-Upload-Protocol": "raw", "Content-Type": "video/mp4"}, "POST")["file"]
    while f.get("state") == "PROCESSING":
        time.sleep(3); f = pide(f"{base}/v1beta/{f['name']}?key={key}")
    pregunta = (
        "Eres un montador exigente de YouTube Shorts para público español de 14-25 años. Mira y escucha el vídeo entero. "
        "Busca SOLO fallos graves y concretos que se puedan arreglar cambiando la animación: 1) los 3 primeros segundos no muestran "
        "el momento más fuerte, sin texto grande en el segundo 0 o con la cara que no corresponde (sonriendo en una tragedia); "
        "2) personajes u objetos cortados por el borde o tapados; 3) texto o subtítulos que tapan caras o se solapan; "
        "4) planos con todo quieto más de 2 segundos o planos de relleno; 5) dibujos que no representan lo que dice la voz o fotos "
        "que no son de lo que se cuenta; 6) pantallas vacías, negras o a medio dibujar. 7) partes de la explicación que un niño de 12 años no entendería porque lo dibujado no deja claro qué pieza es, qué pasa o por qué (arreglo: rótulos, flechas o enseñar el paso). No pidas cambiar el guion ni la voz. "
        'Responde SOLO con JSON: {"graves": [{"segundo": 0.0, "problema": "...", "arreglo": "..."}]} '
        "con como mucho 5 elementos; lista vacía si no hay nada grave.")
    body = {"contents": [{"parts": [{"file_data": {"mime_type": "video/mp4", "file_uri": f["uri"]}}, {"text": pregunta}]}],
            "generationConfig": {"responseMimeType": "application/json"}}
    for intento in range(4):
        try:
            r = pide(f"{base}/v1beta/models/gemini-flash-latest:generateContent?key={key}", json.dumps(body).encode(),
                     {"Content-Type": "application/json"})
            graves = json.loads(r["candidates"][0]["content"]["parts"][0]["text"]).get("graves", [])[:5]
            break
        except Exception as e:  # 503 por demanda, JSON raro...
            print("revisor: intento", intento + 1, "fallido:", type(e).__name__, getattr(e, "code", "")); time.sleep(30)
    else:
        return 0
    if not graves:
        print("revisor: sin fallos graves."); return 0
    lineas = [f"- Segundo {g.get('segundo')}: {g.get('problema')} → {g.get('arreglo')}" for g in graves]
    open(os.path.join(carpeta, "critica.md"), "w", encoding="utf-8").write("\n".join(lineas) + "\n")
    print("revisor: fallos graves:\n" + "\n".join(lineas)); return 10

try:
    sys.exit(main())
except Exception as e:
    print("revisor: no he podido revisar:", type(e).__name__); sys.exit(0)
