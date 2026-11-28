"""
Renueva el permiso de YouTube y lo guarda en los secretos del repo de GitHub, sin que el
token se vea nunca por pantalla.

    python -m modal run herramientas/renovar_permiso.py

1. Saca YT_CLIENT_ID y YT_CLIENT_SECRET del secreto `curiosidades` de Modal.
2. Lanza autorizar.mjs: se abre el navegador, eliges la cuenta del canal y aceptas.
   (Google avisará de «app no verificada»: Configuración avanzada → Ir a la app. Es tuya.)
3. Cifra el token nuevo y lo pone en el secreto YT_REFRESH_TOKEN del repo de GitHub.
   El token de GitHub sale de la sesión de Git de este PC (cuenta curiosidadesanimadas7-dot).
"""
import os
import pathlib
import subprocess
import tempfile

import modal

REPO = "curiosidadesanimadas7-dot/curiosidades-animadas"
AQUI = pathlib.Path(__file__).resolve().parent
AUTORIZAR = AQUI.parent / "skill-videos" / "automatizacion" / "autorizar.mjs"

app = modal.App("renovar-permiso")


@app.function(secrets=[modal.Secret.from_name("curiosidades")], timeout=60)
def credenciales():
    return os.environ["YT_CLIENT_ID"], os.environ["YT_CLIENT_SECRET"]


def token_github():
    entrada = "protocol=https\nhost=github.com\nusername=curiosidadesanimadas7-dot\n\n"
    r = subprocess.run(["git", "credential", "fill"], input=entrada, capture_output=True, text=True,
                       env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
    for linea in r.stdout.splitlines():
        if linea.startswith("password="):
            return linea.split("=", 1)[1]
    raise SystemExit("No hay sesión de GitHub guardada para curiosidadesanimadas7-dot en este PC.")


def poner_secreto(nombre, valor, gh):
    import base64
    import json
    import urllib.request
    from nacl import encoding, public
    h = {"Authorization": f"Bearer {gh}", "Accept": "application/vnd.github+json"}
    with urllib.request.urlopen(urllib.request.Request(
            f"https://api.github.com/repos/{REPO}/actions/secrets/public-key", headers=h)) as r:
        pk = json.load(r)
    caja = public.SealedBox(public.PublicKey(pk["key"].encode(), encoding.Base64Encoder()))
    cuerpo = json.dumps({"encrypted_value": base64.b64encode(caja.encrypt(valor.encode())).decode(),
                         "key_id": pk["key_id"]}).encode()
    req = urllib.request.Request(f"https://api.github.com/repos/{REPO}/actions/secrets/{nombre}",
                                 data=cuerpo, headers={**h, "Content-Type": "application/json"}, method="PUT")
    with urllib.request.urlopen(req) as r:
        print(f"{nombre} guardado en GitHub ({r.status}).")


@app.local_entrypoint()
def main():
    gh = token_github()
    cid, csec = credenciales.remote()
    with tempfile.TemporaryDirectory() as d:
        destino = pathlib.Path(d) / "t"
        print("Se abre el navegador: elige la cuenta del canal y acepta.")
        r = subprocess.run(["node", str(AUTORIZAR), "--abrir", "--guardar", str(destino)],
                           env={**os.environ, "YT_CLIENT_ID": cid, "YT_CLIENT_SECRET": csec})
        if not destino.exists() or not destino.read_text().strip():
            raise SystemExit("No se ha completado el permiso.")
        poner_secreto("YT_REFRESH_TOKEN", destino.read_text().strip(), gh)
    print("Hecho. El permiso nuevo ya está en GitHub.")
