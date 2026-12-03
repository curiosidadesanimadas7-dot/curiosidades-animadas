# Descarga los vídeos de reserva (releases «reserva-AAAA-MM-DD» del repo) a una carpeta de tu PC.
#   powershell -File descargar-reserva.ps1
# Necesita `gh` con la sesión iniciada. Solo baja los que aún no tienes.
param(
  [string]$Repo = "curiosidadesanimadas7-dot/curiosidades-animadas",
  [string]$Destino = "C:\Users\ruben\Desktop\CURIOSIDADES ANIMADAS YT\videos-reserva"
)
$gh = (Get-Command gh -ErrorAction SilentlyContinue).Source
if (-not $gh) { $gh = "C:\Program Files\GitHub CLI\gh.exe" }
New-Item -ItemType Directory -Force $Destino | Out-Null
$etiquetas = & $gh release list -R $Repo --limit 100 --json tagName --jq '.[].tagName' | Where-Object { $_ -like "reserva-*" }
foreach ($e in $etiquetas) {
  $carpeta = Join-Path $Destino ($e -replace "^reserva-", "")
  if (Test-Path (Join-Path $carpeta "video.mp4")) { continue }
  New-Item -ItemType Directory -Force $carpeta | Out-Null
  & $gh release download $e -R $Repo -D $carpeta --clobber
  Write-Host "Bajado: $carpeta"
}
Write-Host "Listo. Vídeos en $Destino"
