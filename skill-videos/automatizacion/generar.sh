#!/usr/bin/env bash
# Hace el vídeo del día de un canal sin que nadie mire.
# Lo llama dia.sh, que cada día a las 4:30 lanza GitHub Actions (.github/workflows/video-del-dia.yml).
#
#   bash skill-videos/automatizacion/generar.sh curiosidades-animadas
#
# Necesita: Node 22+, Chrome, FFmpeg, el comando `claude` y CLAUDE_CODE_OAUTH_TOKEN
# (el plan Pro, sacado con `claude setup-token`; va en los secretos del repo de GitHub).
# Lo único que hace este script es preparar la carpeta y el encargo: el vídeo
# lo monta Claude siguiendo la skill, paso por paso, como si se lo pidieras tú.
set -euo pipefail
export LC_ALL=C

CANAL="${1:-${CANAL:-curiosidades-animadas}}"
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL="$(cd "$AQUI/.." && pwd)"
BRIEF="$AQUI/canales/$CANAL.md"
HISTORIAL="$AQUI/canales/$CANAL-historial.md"

# Donde va el vídeo. Por defecto, una carpeta `salida/` donde lo hayas lanzado.
# El segundo argumento es la carpeta dentro de salida/CANAL/, y puede llevar barras:
#   bash generar.sh curiosidades-animadas 2026-11-24/1-publicar
SALIDA="${SALIDA:-$PWD/salida}"
FECHA="$(TZ=Europe/Madrid date +%Y-%m-%d)"
DIAS=(domingo lunes martes miércoles jueves viernes sábado)
DIA="${DIAS[$(TZ=Europe/Madrid date +%w)]}"
# El pilar del día (30/11): rota uno por día, para que cada pilar pase por todos los días de la semana.
PILARES=(peligro dinero espacio)
PILAR="${PILAR:-${PILARES[$(( ( $(date -u -d "$FECHA" +%s) / 86400 + 2 + ${PILAR_DESPLAZA:-0} ) % 3 ))]}}"
NOMBRE="${2:-$FECHA}"
PROYECTO="$SALIDA/$CANAL/$NOMBRE"
PADRE="$(dirname "$PROYECTO")"

# Sonnet y no Opus desde el 25/11: con Opus el vídeo agotó el límite del plan Pro
# a medias (24/11). Para probar otro: CLAUDE_MODEL=claude-opus-5 bash generar.sh ...
MODELO="${CLAUDE_MODEL:-claude-sonnet-5-5}"
VUELTAS="${MAX_TURNS:-300}"
MODO_PERMISOS="${MODO_PERMISOS:-acceptEdits}"
IDEA="${IDEA:-}"
# El tema que deja fijado Rubén para el próximo vídeo (dia.sh lo borra cuando sale bien).
IDEA_FIJA="$AQUI/canales/$CANAL-idea.md"
if [ -z "$IDEA" ] && [ -s "$IDEA_FIJA" ]; then IDEA="$(cat "$IDEA_FIJA")"; fi

aviso() { printf '\n==> %s\n' "$1"; }
morir() { printf '\nERROR: %s\n' "$1" >&2; exit 1; }

# --- Comprobaciones antes de gastar nada --------------------------------------
[ -f "$BRIEF" ] || morir "No existe el brief del canal: $BRIEF
Copia otro brief de automatizacion/canales/ y rellénalo."
if grep -q "RELLENA" "$BRIEF"; then
  morir "El brief $BRIEF todavía tiene cosas sin rellenar (busca RELLENA)."
fi
# En la nube no hay sesión iniciada: Claude entra con el token del plan Pro.
if [ -n "${MODAL_TASK_ID:-}${GITHUB_ACTIONS:-}" ] && [ -z "${CLAUDE_CODE_OAUTH_TOKEN:-}${ANTHROPIC_API_KEY:-}" ]; then
  morir "Falta CLAUDE_CODE_OAUTH_TOKEN en los secretos (sale de: claude setup-token)."
fi

# --- ¿Dónde está Claude Code? -------------------------------------------------
# No se da por hecho que esté en el PATH: la app de escritorio lo instala en
# .local/bin y NO lo añade (en Modal va instalado con npm y sí está en el PATH).
CLAUDE="${CLAUDE_BIN:-}"
if [ -z "$CLAUDE" ]; then
  if command -v claude >/dev/null 2>&1; then
    CLAUDE="claude"
  else
    for C in "$HOME/.local/bin/claude.exe" "$HOME/.local/bin/claude" \
             "$HOME/.claude/local/claude" "$HOME/.claude/local/claude.exe"; do
      if [ -x "$C" ]; then CLAUDE="$C"; break; fi
    done
  fi
fi
[ -n "$CLAUDE" ] || morir "No encuentro el comando 'claude'.
Búscalo con:  where.exe claude
y pásalo con: CLAUDE_BIN=C:/ruta/a/claude.exe"

command -v ffprobe >/dev/null || morir "No encuentro ffprobe (instala FFmpeg)."

if [ -d "$PROYECTO" ]; then
  aviso "Ya había una carpeta de hoy. La aparto como $NOMBRE-$(date +%H%M)."
  mv "$PROYECTO" "$PROYECTO-$(date +%H%M)"
fi

# --- 1. La carpeta del vídeo, ya en vertical y con la plantilla encima --------
aviso "Creando el proyecto en $PROYECTO"
mkdir -p "$PADRE"
(cd "$PADRE" && npx --yes hyperframes init "$(basename "$PROYECTO")" --resolution portrait --non-interactive)
cp -r "$SKILL/plantilla/." "$PROYECTO/"
# Estilo del vídeo: "2d" (dibujo plano) o "3d" (el motor antiguo). Desde el 10/12 se ALTERNAN (un día cada uno; con dos vídeos al día, el 1.º y el 2.º llevan estilos distintos), para
# comparar con datos (los 2D se estancaban en ~1.000 visitas). 10/12 = 3d, 11/12 = 2d… Para forzar: ESTILO_VIDEO=2d|3d.
# Vídeo LARGO de prueba (desde el 16/12): los sábados, el 2.º vídeo del día dura 55-65 s, en 3D, con historia y giro (forma B).
# Sirve para comparar con los cortos. Para forzarlo o quitarlo: LARGO=1|0.
# Además de los sábados, las fechas escritas en largo-fechas.txt (una por línea, AAAA-MM-DD, hora de Madrid) también llevan vídeo largo en el 2.º hueco.
# 19/12: el vídeo largo queda DESACTIVADO (Rubén; perjudicaba la retención). Para uno suelto: LARGO=1.
LARGO="${LARGO:-0}"
# 21/12: el estilo del canal es «muneco» (mundo 3D con muñecos de cabeza redonda y cámara que viaja; plantilla-muneco/).
# Los de antes siguen ahí: ESTILO_VIDEO=2d | 3d | alterna (2d y 3d por turnos). El vídeo largo sale siempre en 2d.
ESTILO_VIDEO="${ESTILO_VIDEO:-muneco}"
[ "$LARGO" = 1 ] && [ "$ESTILO_VIDEO" != alterna ] && ESTILO_VIDEO=2d
echo "$LARGO" > "$PROYECTO/largo.txt"
if [ "$ESTILO_VIDEO" = alterna ]; then ESTILO_VIDEO=$([ $(( ( $(date -u -d "$FECHA" +%s) / 86400 + ${SLOT:-0} ) % 2 )) -eq 1 ] && echo 3d || echo 2d); fi
echo "$ESTILO_VIDEO" > "$PROYECTO/estilo.txt"   # lo recoge subir.mjs para la reseña
case "$ESTILO_VIDEO" in
  muneco)
    cp -r "$SKILL/plantilla-muneco/." "$PROYECTO/"
    rm -f "$PROYECTO/motor/estilo3d.js"
    PROMPT="$AQUI/prompt-muneco.md" ;;
  2d)
    cp -r "$SKILL/plantilla2d/." "$PROYECTO/"
    rm -f "$PROYECTO/motor/estilo3d.js"      # nada del motor 3D en un vídeo 2D
    PROMPT="$AQUI/prompt2d.md" ;;
  *)
    # Los modelos 3D (Kenney, CC0) que carga mundo.modelo(): ./modelos/<pack>/<nombre>.glb
    cp -r "$SKILL/modelos" "$PROYECTO/modelos"
    PROMPT="$AQUI/prompt.md" ;;
esac
[ -f "$PROYECTO/escena.js" ] || morir "La plantilla no se ha copiado bien en $PROYECTO."

# --- 2. El encargo -----------------------------------------------------------
# Se junta el guion de trabajo (prompt.md) con el brief del canal y con los temas
# que ya se han contado, para que no repita.
ENCARGO="$PROYECTO/encargo.md"
{
  if [ "$ESTILO_VIDEO" = "2d" ]; then
    cat <<'ADENDA2D'
# ⚠️ ESTE VÍDEO ES EN 2D (manda sobre todo lo que pone más abajo)

Desde el 1/12 los vídeos se dibujan en **2D plano**, no en 3D. En la carpeta del proyecto tienes `ESTILO2D.md` y
`motor/estilo2d.js`: **LEE `ESTILO2D.md` ENTERO antes de montar nada.** Ahí está todo lo que hay (decorados, atrezos, mapa,
personajes vestidos, cámara) y cómo se cuenta: un corte cada 1-2 segundos, tres lugares como mínimo, planos generales y
primeros planos de caras, atrezo con texto, un protagonista fijo con su sombrero.

**Ignora de este encargo y de `SKILL2D.md` todo lo que sea 3D (si aparece):** `motor/estilo3d.js`, `mundo.casa/arbol/farola/caja/losa/suelo`,
`mundo.modelo`, `mundo.escenario`, `mundo.planeta`, los modelos 3D y su catálogo, las luces, y los personajes 3D. En 2D la
escena se monta con `import { crearMundo2d } from "./motor/estilo2d.js"` (mira el `escena.js` de ejemplo).

**Lo que NO cambia:** el guion, la voz, `assets/transcript.json`, los subtítulos (`subtitulos.mjs`), las pegatinas 2D, las
palabras clave, `sfx.json`, `resumen.json`, la portada, el historial, el pilar de hoy y todas las reglas del brief del canal.

---

ADENDA2D
  fi
  if [ "$LARGO" = 1 ]; then
    cat <<'ADENDALARGO'
# ⚠️ ESTE VÍDEO ES LARGO (manda sobre las duraciones de más abajo)

Es la prueba semanal de vídeo largo. **Ignora lo de «30-35 s», «85-100 palabras», «voz 29-36 s», «10-14 planos» y «video 30-37 s»** y usa:
- **Guion de 150 a 175 palabras**, **voz de 55 a 65 s** (voz.sh avisará de «entre 29 y 36»: ignóralo, vale entre 55 y 65) y **vídeo de 56 a 68 s**.
- **Forma B de 5 actos** del brief, con un **protagonista con nombre, algo en juego, un rival o una burla y un giro** que lo resuelve la ciencia
  o un dato real. Los datos, reales y comprobados; los personajes y la apuesta pueden ser inventados y se dice en la descripción.
- **De 28 a 36 planos** (un corte cada ~2 s), en **2D plano**, con objetos propios en cada plano
  (cartel, termómetro, periódico, calendario, bocadillos de texto, flechas con la cifra, un número grande en pantalla).
- **El primer plano ya engancha** con la contradicción (como «Hizo su puente 15 CM más corto… a propósito») y el final cierra el bucle.
- Cuida el tiempo: **no te compliques con deformaciones físicas** (puentes que se arquean, etc.); cuéntalo con planos y cortes.

---

ADENDALARGO
  fi
  sed -e "s|{{CANAL}}|$CANAL|g" \
      -e "s|{{FECHA}}|$FECHA|g" \
      -e "s|{{DIA}}|$DIA|g" \
      -e "s|{{PILAR}}|$PILAR|g" \
      -e "s|{{HISTORIAL}}|$HISTORIAL|g" \
      -e "s|{{AUTO}}|$AQUI|g" \
      "$PROMPT"
  echo
  echo "---"
  echo
  echo "## El brief del canal \`$CANAL\`"
  echo
  cat "$BRIEF"
  echo
  echo "---"
  echo
  echo "## Lo que ya has contado en este canal (no lo repitas)"
  echo
  if [ -s "$HISTORIAL" ]; then cat "$HISTORIAL"; else echo "Todavía nada: este es el primero."; fi
  # Forma de hoy (17/12): al menos 2 de cada 3 vídeos son una HISTORIA REAL (forma A o B); la C (explicación) como mucho 1 de cada 3.
  ULTC=$(node -e 'try{const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const l=(Array.isArray(d)?d:d.videos||[]).slice(-2).map(x=>x.forma);console.log(l.join(","))}catch(e){console.log("")}' "$AQUI/canales/$CANAL-programados.json" 2>/dev/null)
  echo
  echo "## Forma obligatoria de hoy"
  echo
  case "$ULTC" in
    *C*) echo "Entre los 2 últimos vídeos hubo una explicación (forma C). **Hoy toca forma A o B: una HISTORIA REAL** (persona con nombre, lugar y fecha, o un caso concreto) con giro. La C no vale hoy." ;;
    *)   echo "Elige A o B (historia real con persona, lugar y fecha) salvo que el tema sea una noticia tocha que solo se cuente bien como C." ;;
  esac
  if [ -n "$IDEA" ]; then
    echo
    echo "---"
    echo
    echo "## La idea de hoy (manda sobre la elección de tema del brief)"
    echo
    echo "$IDEA"
  fi
} > "$ENCARGO"

# --- 3. Que Claude lo monte --------------------------------------------------
aviso "Claude se pone a montar el vídeo (modelo $MODELO). Esto es lo largo."
cd "$PROYECTO"
# Sin nadie delante, cualquier comando que pida aprobación se queda bloqueado
# (pasó el 24/11: no salió ni la voz). Así que se le deja usar SOLO lo que pide
# la skill; lo demás (curl, borrar fuera, etc.) sigue bloqueado. Probado.
#   --add-dir: la skill instalada (SKILL.md, voz.sh, portada.sh, referencias/)
#              y canales/ de esta copia (el historial que tiene que apuntar).
#   Las reglas con "=" son para portada.sh, que se lanza con GANCHO=... delante.
PERMISOS=(
  "Bash(bash:*)"
  "Bash(npx hyperframes:*)" "Bash(npx --yes hyperframes:*)"
  "Bash(npm run:*)"
  "Bash(node:*)"
  "Bash(ffprobe:*)" "Bash(ffmpeg:*)"
  "Bash(GANCHO=*)" "Bash(CLAVE=*)" "Bash(SEGUNDO=*)" "Bash(RECORTE_Y=*)"
  # Para buscar la noticia del día y comprobar cada dato (desde el 26/11).
  "WebSearch" "WebFetch"
)
SKILL_INSTALADA="$HOME/.claude/skills/skill-videos"
# En Modal canales/ es un enlace al volumen (/__modal/volumes/...): Claude solo deja
# escribir en la ruta REAL, así que se le da también esa (25/11 no pudo apuntar el historial).
CANALES_REAL="$(cd "$AQUI/canales" && pwd -P)"
set +e
"$CLAUDE" -p "$(cat "$ENCARGO")" \
  --model "$MODELO" \
  --max-turns "$VUELTAS" \
  --permission-mode "$MODO_PERMISOS" \
  --add-dir "$SKILL_INSTALADA" "$AQUI" "$AQUI/canales" "$CANALES_REAL" \
  --allowedTools "${PERMISOS[@]}" \
  --verbose 2>&1 | tee claude.log
SALIO=${PIPESTATUS[0]}
set -e
[ "$SALIO" -eq 0 ] || morir "Claude ha terminado mal (código $SALIO). Mira $PROYECTO/claude.log."

# --- 3b. Segunda pasada (20/12): Gemini mira el vídeo y, si ve fallos graves, Claude los arregla y vuelve a renderizar.
# Gasta algo más de la cuota de Claude. Para apagarlo: ARREGLO=0. Si algo falla, se queda el primer vídeo.
if [ "${ARREGLO:-1}" = 1 ] && [ -f video.mp4 ]; then
  set +e; python3 "$AQUI/revisor.py" . ; REV=$?; set -e
  if [ "$REV" = 10 ]; then
    aviso "Segunda pasada: arreglando lo que ha visto el revisor."
    cp -f video.mp4 video-primera.mp4; cp -f index.html index-primera.html; cp -f escena.js escena-primera.js 2>/dev/null || true
    set +e
    "$CLAUDE" -p "En esta carpeta hay un vídeo ya montado (escena.js, index.html, video.mp4). Un revisor ha visto estos fallos:
$(cat critica.md)
Comprueba cada uno con fotogramas (ffmpeg o hyperframes snapshot); arregla SOLO los que sean ciertos, tocando escena.js o index.html, y vuelve a renderizar video.mp4 igual que la primera vez. NO cambies el guion, la voz, el transcript, los subtítulos ni resumen.json. Si ninguno es cierto, no toques nada." \
      --model "$MODELO" --max-turns 40 --permission-mode "$MODO_PERMISOS" \
      --add-dir "$SKILL_INSTALADA" "$AQUI" --allowedTools "${PERMISOS[@]}" --verbose 2>&1 | tee claude-arreglo.log
    OK=${PIPESTATUS[0]}; set -e
    D1=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video-primera.mp4)
    D2=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4 2>/dev/null || echo 0)
    if [ "$OK" -ne 0 ] || ! awk -v a="$D1" -v b="${D2:-0}" 'BEGIN{ exit !(b > a-1 && b < a+1) }'; then
      cp -f video-primera.mp4 video.mp4; cp -f index-primera.html index.html; cp -f escena-primera.js escena.js 2>/dev/null || true
      aviso "El arreglo no ha salido bien; se queda el primer vídeo."
    fi
  fi
fi

# Créditos de las fotos reales en la descripción (obligatorio con CC BY).
node "$AQUI/fotos.mjs" --creditos || true

# --- 4. ¿Ha salido un vídeo que valga? ---------------------------------------
[ -f "$PROYECTO/video.mp4" ] || morir "No hay video.mp4 en $PROYECTO. Mira claude.log."

D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$PROYECTO/video.mp4")
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$PROYECTO/video.mp4")
H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$PROYECTO/video.mp4")
aviso "Vídeo listo: $PROYECTO/video.mp4 — ${W}×${H}, $(printf '%.1f' "$D") s"
[ "$W" = 1080 ] && [ "$H" = 1920 ] || morir "No mide 1080×1920 (mide ${W}×${H})."
if [ "$LARGO" = 1 ]; then
  awk -v d="$D" 'BEGIN{ exit !(d >= 48 && d <= 72) }' || morir "Dura $(printf '%.1f' "$D") s y el vídeo largo tiene que durar entre 48 y 72."
else
  awk -v d="$D" 'BEGIN{ exit !(d >= 21 && d <= 46) }' || morir "Dura $(printf '%.1f' "$D") s y tiene que durar entre 21 y 46."
fi

# La voz tiene que sonar de verdad (23/12 salió un vídeo sin voz). Si no se puede arreglar, el vídeo falla y no se sube.
bash "$AQUI/comprobar_voz.sh" "$PROYECTO" || morir "El vídeo no tiene voz y no se ha podido arreglar. Mira comprobar_voz en el registro."

# Audio a -14 LUFS (desde el 16/12). Si falla, se queda el vídeo tal cual. Y una revisión final que solo informa (revision.txt).
bash "$AQUI/sfx_auto.sh" "$PROYECTO" || true
bash "$AQUI/musica.sh" "$PROYECTO" || true
bash "$AQUI/masterizar.sh" "$PROYECTO" || true
bash "$AQUI/revision.sh" "$PROYECTO" || true

aviso "Hecho. El vídeo está en $PROYECTO/video.mp4"
