#!/usr/bin/env bash
# Masteriza el audio de video.mp4 a -14 LUFS (lo que piden Instagram, TikTok y YouTube), pico real <= -1,5 dB.
# El vídeo no se vuelve a codificar (-c:v copy). Si algo falla, se queda el vídeo original.
#   bash masterizar.sh [carpeta-del-proyecto]
set -uo pipefail
export LC_ALL=C
DIR="${1:-.}"; V="$DIR/video.mp4"
[ -f "$V" ] || { echo "masterizar: no hay $V"; exit 0; }
ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$V" | grep -q audio || { echo "masterizar: el vídeo no tiene audio, no se toca."; exit 0; }
J=$(ffmpeg -hide_banner -nostats -i "$V" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | grep "\"$1\"" | head -1 | sed 's/.*: *"\(.*\)".*/\1/'; }
MI=$(g input_i); MTP=$(g input_tp); MLRA=$(g input_lra); MT=$(g input_thresh); OFF=$(g target_offset)
if [ -z "$MI" ] || [ -z "$OFF" ]; then echo "masterizar: no he podido medir; se queda el original."; exit 0; fi
cp -f "$V" "$DIR/video-sin-masterizar.mp4"
if ffmpeg -hide_banner -loglevel error -y -i "$DIR/video-sin-masterizar.mp4" \
     -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MT:offset=$OFF:linear=true:print_format=summary,aresample=48000" \
     -c:v copy -c:a aac -b:a 192k -movflags +faststart "$DIR/video-master.mp4"; then
  mv -f "$DIR/video-master.mp4" "$V"
  echo "masterizar: de ${MI} LUFS a -14 LUFS."
else
  rm -f "$DIR/video-master.mp4"; echo "masterizar: ha fallado; se queda el original."
fi
