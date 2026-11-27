$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
New-Item -ItemType Directory -Force public/demos | Out-Null
$designs = @(
  @("ROSTO", "LEGENDAS EM MOVIMENTO", "2340e0", "ffd23d"),
  @("SEM ROSTO", "IMAGEM + LOCUCAO", "101a4a", "ffc4dd"),
  @("COMERCIAL", "PROBLEMA / SOLUCAO", "ff5a26", "fffaf0"),
  @("MOVA", "TIPOGRAFIA CINETICA", "ffd23d", "2340e0"),
  @("3D", "LUZ / CAMARA / OBJETO", "2340e0", "fffaf0"),
  @("APP", "UMA ACAO POR CENA", "ffc4dd", "101a4a"),
  @("PRODUTO", "TEXTURA / USO / DETALHE", "101a4a", "ffd23d"),
  @("MARCA", "EQUIPE / PROCESSO", "2340e0", "fffaf0"),
  @("APRENDA", "PERGUNTA / TRES PASSOS", "ffd23d", "101a4a"),
  @("ANUNCIO", "ABERTURA / CHAMADA", "ff5a26", "fffaf0")
)
for ($i=0; $i -lt $designs.Length; $i++) {
  $title,$sub,$bg,$fg = $designs[$i]
  $filter = "drawgrid=w=52:h=52:t=1:c=white@0.13,drawbox=x=24:y=24:w=592:h=312:t=2:c=0x${fg}@0.45,drawtext=fontfile='C\:/Windows/Fonts/ariblk.ttf':text='$title':fontsize=72:fontcolor=0x${fg}:x=(w-tw)/2:y='h/2-th/2-24+45*exp(-6*t)*cos(17*t)':alpha='min(1,t*7)',drawtext=fontfile='C\:/Windows/Fonts/arial.ttf':text='$sub':fontsize=19:fontcolor=0x${fg}:x=(w-tw)/2:y=235:alpha='max(0,min(1,(t-0.6)*3))'"
  ffmpeg -loglevel error -y -f lavfi -i "color=c=0x${bg}:s=640x360:r=24:d=3" -vf $filter -an -c:v libx264 -crf 23 -pix_fmt yuv420p -movflags +faststart "public/demos/style-$i.mp4"
  if ($LASTEXITCODE) { throw "Falha ao produzir o vídeo $i." }
}
