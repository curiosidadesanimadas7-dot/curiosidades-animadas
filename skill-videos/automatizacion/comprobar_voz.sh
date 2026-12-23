#!/usr/bin/env bash
# Comprueba que la voz está de verdad en el audio de video.mp4 (23/12: un vídeo salió sin voz, solo música y efectos).
#   bash comprobar_voz.sh [carpeta-del-proyecto]
# Si la voz no suena, la vuelve a mezclar desde assets/voz.wav; si aun así no suena, sale con error y el vídeo NO se sube.
set -uo pipefail
export LC_ALL=C
DIR="${1:-.}"; cd "$DIR" || exit 1
[ -f video.mp4 ] && [ -f assets/voz.wav ] && [ -f assets/transcript.json ] || { echo "comprobar_voz: faltan video.mp4, voz.wav o transcript.json"; exit 1; }
ESPERADAS=$(node -e 'const t=JSON.parse(require("fs").readFileSync("assets/transcript.json","utf8"));console.log((Array.isArray(t)?t:t.words||[]).length)')
oye() {  # palabras que reconoce whisper en el audio del vídeo
  local W; W=$(mktemp -d)
  ffmpeg -v error -y -i "$1" -vn -ac 1 -ar 16000 "$W/a.wav" || { echo 0; return; }
  (cd "$W" && hyperframes transcribe a.wav --model small --language es >/dev/null 2>&1) || true
  node -e 'try{const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log((Array.isArray(t)?t:t.words||[]).length)}catch(e){console.log(0)}' "$W/transcript.json"
  rm -rf "$W" 2>/dev/null || true
}
suena() { awk -v n="$1" -v e="$ESPERADAS" 'BEGIN{ exit !(e == 0 || n >= e * 0.6) }'; }
N=$(oye video.mp4)
if suena "$N"; then echo "comprobar_voz: ✓ la voz suena ($N de $ESPERADAS palabras)"; exit 0; fi
echo "comprobar_voz: ✗ la voz NO suena en video.mp4 ($N de $ESPERADAS palabras). La mezclo desde assets/voz.wav."
cp -f video.mp4 video-sin-voz.mp4
ffmpeg -v error -y -i video-sin-voz.mp4 -i assets/voz.wav -filter_complex "[0:a]volume=0.7[m];[1:a]aresample=48000,volume=1.0[v];[m][v]amix=inputs=2:duration=first:normalize=0:dropout_transition=0[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k video.mp4 || { cp -f video-sin-voz.mp4 video.mp4; echo "comprobar_voz: no pude mezclarla"; exit 1; }
N=$(oye video.mp4)
if suena "$N"; then echo "comprobar_voz: ✓ arreglado ($N de $ESPERADAS palabras)"; exit 0; fi
echo "comprobar_voz: ✗ sigue sin oírse ($N de $ESPERADAS palabras)"; exit 1
