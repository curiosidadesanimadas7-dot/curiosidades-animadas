#!/usr/bin/env bash
# Efectos de sonido AUTOMÁTICOS (18/12): Sonnet casi nunca ponía sfx. Aquí se detectan los cortes del vídeo ya renderizado y se mete
# un whoosh en cada corte, un golpe en el segundo 0 y un "pop" cuando aparece una palabra clave grande (no, solo cortes). Sonidos generados
# con ffmpeg (sin copyright). Si el vídeo ya trae efectos propios (sfx.json con más de 3), no se toca. Si algo falla se queda el original.
#   bash sfx_auto.sh [carpeta-del-proyecto]
set -uo pipefail
export LC_ALL=C
DIR="${1:-.}"; V="$DIR/video.mp4"
[ -f "$V" ] || exit 0
ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$V" | grep -q audio || exit 0
if [ -s "$DIR/sfx.json" ] && [ "$(grep -o '"t"\|"at"\|"time"\|"start"' "$DIR/sfx.json" | wc -l)" -gt 3 ]; then echo "sfx_auto: el vídeo ya trae efectos propios."; exit 0; fi
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
CUTS=$(ffmpeg -hide_banner -nostats -i "$V" -vf "select='gt(scene,0.28)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | awk -v d="$DUR" 'BEGIN{p=-9} $1>0.4 && $1<d-0.5 && $1-p>0.9 {print $1; p=$1}' | head -40)
N=$(echo "$CUTS" | grep -c . || true)
[ "$N" -ge 1 ] || { echo "sfx_auto: no he detectado cortes."; exit 0; }
W="$DIR/_whoosh.wav"; G="$DIR/_golpe.wav"
ffmpeg -hide_banner -loglevel error -y -f lavfi -i "anoisesrc=d=0.45:c=pink:r=48000" -af "highpass=f=500,lowpass=f=6500,afade=t=in:d=0.2,afade=t=out:st=0.2:d=0.25,volume=2.2" "$W" || exit 0
ffmpeg -hide_banner -loglevel error -y -f lavfi -i "aevalsrc='0.9*sin(2*PI*(70-40*t)*t)*exp(-9*t)':d=0.5:s=48000" "$G" || exit 0
# 1 golpe en t=0 y 1 whoosh por corte, adelantado 40 ms
IN="-i $V -i $G"; FC="[1:a]adelay=0|0[g0]"; MIX="[g0]"; i=0
for t in $CUTS; do
  i=$((i+1)); ms=$(awk -v t="$t" 'BEGIN{m=int((t-0.04)*1000); if(m<0)m=0; print m}')
  IN="$IN -i $W"; FC="$FC;[$((i+1)):a]adelay=${ms}|${ms}[w$i]"; MIX="$MIX[w$i]"
done
cp -f "$V" "$DIR/video-sin-sfx.mp4"
if ffmpeg -hide_banner -loglevel error -y $IN -filter_complex "$FC;${MIX}amix=inputs=$((i+1)):normalize=0:duration=longest,volume=0.30[fx];[0:a][fx]amix=inputs=2:duration=first:normalize=0[o]" \
   -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$DIR/video-sfx.mp4"; then
  mv -f "$DIR/video-sfx.mp4" "$V"; echo "sfx_auto: golpe inicial + $i whoosh en los cortes."
else rm -f "$DIR/video-sfx.mp4"; echo "sfx_auto: ha fallado; se queda el original."; fi
rm -f "$W" "$G"
