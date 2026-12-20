# Click-through test of the built site in headless Microsoft Edge.
# Copies zz-test.html next to the site's pages (the top of the project), runs it, prints the results and removes it again.
# Usage (PowerShell):  .\tools\runtest.ps1
$root = Split-Path -Parent $PSScriptRoot
$site = Split-Path -Parent $root
$driver = Join-Path $site "zz-test.html"
$work = Join-Path $env:TEMP "rebellion-manual-test"
New-Item -ItemType Directory -Force $work | Out-Null
Copy-Item (Join-Path $PSScriptRoot "zz-test.html") $driver -Force
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$err = Join-Path $work "edge-log.txt"
$url = ([System.Uri]$driver).AbsoluteUri
$a = @("--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=$work\profile", "--window-size=1300,1000", "--virtual-time-budget=120000", "--allow-file-access-from-files", "--enable-logging=stderr", "--v=0", "--dump-dom", $url)
Start-Process -FilePath $edge -ArgumentList $a -NoNewWindow -Wait -RedirectStandardError $err -RedirectStandardOutput (Join-Path $work "edge-dom.txt") | Out-Null
Remove-Item -LiteralPath $driver -Confirm:$false
$lines = Select-String -Path $err -Pattern '"T (PASS|FAIL|DONE)' | ForEach-Object { (($_.Line -replace '^.*CONSOLE[^"]*"', '') -replace '", source:.*$', '') }
# the PDFs the manual links to must be there
$lines = @($lines) + @("rulebooks\learn-to-play.pdf", "rulebooks\rules-reference.pdf" | ForEach-Object {
  if (Test-Path -LiteralPath (Join-Path $site $_)) { "T PASS rulebook file present: $_" } else { "T FAIL rulebook file missing: $_" } })
$fail = @($lines | Where-Object { $_ -match '^T FAIL' })
"passed: " + @($lines | Where-Object { $_ -match '^T PASS' }).Count
"failed: " + $fail.Count
$fail
$lines | Where-Object { $_ -match '^T DONE' }
