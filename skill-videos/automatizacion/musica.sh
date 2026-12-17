#!/usr/bin/env bash
# Pone una música tranquila de fondo (generada aquí con ffmpeg: sin copyright) que baja sola cuando habla la voz.
# Se ejecuta ANTES de masterizar.sh. Si algo falla se queda el vídeo original.
#   bash musica.sh [carpeta-del-proyecto]
set -uo pipefail
export LC_ALL=C
DIR="${1:-.}"; V="$DIR/video.mp4"
[ -f "$V" ] || exit 0
ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$V" | grep -q audio || { echo "musica: sin audio, no se toca."; exit 0; }
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); DUR=${DUR%.*}; DUR=$((DUR+2))
M="$DIR/musica.wav"
# Acordes suaves (La menor - Fa - Do - Sol), tres notas por acorde, con vibrato lento y eco
ffmpeg -hide_banner -loglevel error -y \
  -f lavfi -i "aevalsrc='0.20*sin(2*PI*110*t)+0.12*sin(2*PI*164.81*t)+0.10*sin(2*PI*220*t)+0.08*sin(2*PI*261.63*t)':d=$DUR:s=48000" \
  -f lavfi -i "aevalsrc='0.20*sin(2*PI*87.31*t)+0.12*sin(2*PI*130.81*t)+0.10*sin(2*PI*174.61*t)+0.08*sin(2*PI*220*t)':d=$DUR:s=48000" \
  -f lavfi -i "aevalsrc='0.20*sin(2*PI*130.81*t)+0.12*sin(2*PI*196*t)+0.10*sin(2*PI*261.63*t)+0.08*sin(2*PI*329.63*t)':d=$DUR:s=48000" \
  -f lavfi -i "aevalsrc='0.20*sin(2*PI*98*t)+0.12*sin(2*PI*146.83*t)+0.10*sin(2*PI*196*t)+0.08*sin(2*PI*246.94*t)':d=$DUR:s=48000" \
  -filter_complex "[0]volume='max(0,min(1,sin(PI*t/16)))':eval=frame[a];[1]volume='max(0,min(1,sin(PI*(t-4)/16)))':eval=frame[b];[2]volume='max(0,min(1,sin(PI*(t-8)/16)))':eval=frame[c];[3]volume='max(0,min(1,sin(PI*(t-12)/16)))':eval=frame[d];[a][b][c][d]amix=inputs=4:normalize=0,tremolo=f=0.18:d=0.25,lowpass=f=900,aecho=0.8:0.7:380|620:0.35|0.25,afade=t=in:d=2,afade=t=out:st=$((DUR-3)):d=3,volume=1.6[m]" \
  -map "[m]" -ar 48000 "$M" 2>/dev/null || { echo "musica: no he podido crear la música."; exit 0; }
cp -f "$V" "$DIR/video-sin-musica.mp4"
# música a -26 dB bajo la voz y baja otros 12 dB cuando habla (sidechain)
if ffmpeg -hide_banner -loglevel error -y -i "$DIR/video-sin-musica.mp4" -i "$M" \
   -filter_complex "[0:a]asplit=2[voz][ctl];[1:a]volume=0.28[mus];[mus][ctl]sidechaincompress=threshold=0.02:ratio=8:attack=40:release=500[musd];[voz][musd]amix=inputs=2:duration=first:normalize=0[o]" \
   -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$DIR/video-musica.mp4"; then
  mv -f "$DIR/video-musica.mp4" "$V"; echo "musica: añadida."
else
  rm -f "$DIR/video-musica.mp4"; echo "musica: ha fallado; se queda el original."
fi
rm -f "$M"
