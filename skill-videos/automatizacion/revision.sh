#!/usr/bin/env bash
# Revisión final automática: escribe revision.txt con ✓/✗ y NO bloquea nada (solo informa).
#   bash revision.sh [carpeta-del-proyecto]
set -uo pipefail
export LC_ALL=C
DIR="${1:-.}"; V="$DIR/video.mp4"; OUT="$DIR/revision.txt"
[ -f "$V" ] || exit 0
: > "$OUT"
ok() { printf '✓ %s\n' "$1" >> "$OUT"; }; mal() { printf '✗ %s\n' "$1" >> "$OUT"; }
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
LARGO=0; [ -f "$DIR/largo.txt" ] && [ "$(cat "$DIR/largo.txt")" = 1 ] && LARGO=1
if [ "$LARGO" = 1 ]; then awk -v d="$D" 'BEGIN{exit !(d>=53&&d<=71)}' && ok "Duración ${D%.*} s (largo: 53-71)" || mal "Duración ${D%.*} s fuera de 53-71 (largo)"
else awk -v d="$D" 'BEGIN{exit !(d>=28&&d<=45)}' && ok "Duración ${D%.*} s (28-45)" || mal "Duración ${D%.*} s fuera de 28-45"; fi
# volumen
R=$(ffmpeg -nostats -i "$V" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p')
I=$(echo "$R" | grep -E "^\s+I:" | head -1 | awk '{print $2}'); P=$(echo "$R" | grep -E "Peak:" | head -1 | awk '{print $2}')
[ -n "$I" ] && { awk -v i="$I" 'BEGIN{exit !(i>=-15&&i<=-13)}' && ok "Volumen ${I} LUFS (objetivo -14)" || mal "Volumen ${I} LUFS (objetivo -14)"; }
[ -n "$P" ] && { awk -v p="$P" 'BEGIN{exit !(p<=-1)}' && ok "Pico real ${P} dBFS (<= -1)" || mal "Pico real ${P} dBFS (debe ser <= -1)"; }
# subtítulos que duran menos de 0,4 s
if [ -f "$DIR/index.html" ]; then
  MIN=0.4; [ "$(cat "$DIR/estilo.txt" 2>/dev/null)" = muneco ] && MIN=0.1   # una palabra cada vez
  N=$(grep -o 'class="clip sub"[^>]*' "$DIR/index.html" | sed -n 's/.*data-duration="\([0-9.]*\)".*/\1/p' | awk -v m="$MIN" '$1<m' | wc -l)
  [ "$N" -eq 0 ] && ok "Ningún subtítulo dura menos de $MIN s" || mal "$N subtítulos duran menos de $MIN s"
fi
[ -f "$DIR/portada.jpg" ] && ok "Hay portada (portada.jpg)" || mal "No hay portada.jpg"
[ -f "$DIR/resumen.json" ] && ok "Hay resumen.json (título, descripción, hashtags)" || mal "Falta resumen.json"
cat "$OUT"
