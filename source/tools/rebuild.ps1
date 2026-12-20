# Rebuilds the site (the pages and assets at the top of the project) from this source folder,
# then syntax-checks the site's scripts.
# Usage (PowerShell):  .\tools\rebuild.ps1
$root = Split-Path -Parent $PSScriptRoot
$site = Split-Path -Parent $root
node (Join-Path $root "build\build.mjs") ($root -replace '\\', '/') ($site -replace '\\', '/')
if ($LASTEXITCODE -ne 0) { "BUILD FAILED: the site was not rebuilt (see the error above)"; exit 1 }
$bad = 0
Get-ChildItem (Join-Path $site "assets\*.js"), (Join-Path $site "assets\js\*.js") | ForEach-Object {
  node --check $_.FullName
  if (-not $?) { $bad++; "SYNTAX ERROR " + $_.Name }
}
"syntax errors: $bad"
