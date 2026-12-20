# Several phone-width views of the built site side by side in one screenshot (headless Microsoft Edge).
# Usage (PowerShell):
#   .\phones.ps1 -Views "index.html@0","rules.html#team@sel:.topic.on .tbl","index.html@click:#qrBtn" -Out C:\temp\phones.png [-Lang en|fa] [-Theme light|dark] [-PW 360] [-PH 900]
# Each view is a page (with an optional #topic), then @ and one of:
#   a number         scroll that far down
#   sel:<selector>   scroll to the first match (add ~2 for the third match)
#   click:<selector> click the first match (for example the quick ref or the menu)
param([Parameter(Mandatory = $true)][string[]]$Views, [Parameter(Mandatory = $true)][string]$Out, [string]$Lang = "en", [string]$Theme = "", [int]$PW = 360, [int]$PH = 900)
$site = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) "field-manual"
$work = Join-Path $env:TEMP "rebellion-manual-phones"
New-Item -ItemType Directory -Force $work | Out-Null
$items = @()
foreach ($v in $Views) {
  $parts = $v.Split("@"); $page = $parts[0]; $y = "0"; if ($parts.Length -gt 1) { $y = $parts[1] }
  if ($y -match '^sel:') { $y = "'" + $y.Substring(4).Replace("'", "\'") + "'" }
  elseif ($y -match '^click:') { $y = "'" + $y.Replace("'", "\'") + "'" }
  $hash = ""; if ($page.Contains("#")) { $hash = $page.Substring($page.IndexOf("#")); $page = $page.Substring(0, $page.IndexOf("#")) }
  $url = ([System.Uri](Join-Path $site $page)).AbsoluteUri + $hash
  $items += "{u:'$url',y:$y,n:'" + $v.Replace("'", "\'") + "'}"
}
$theme = if ($Theme) { "localStorage.setItem('swr.theme','$Theme');" } else { "localStorage.removeItem('swr.theme');" }
$W = $Views.Count * ($PW + 16) + 16
$H = $PH + 34
$html = @"
<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#888;font:12px sans-serif;display:flex;gap:16px;padding:0 16px}
.c{display:flex;flex-direction:column}.c b{height:26px;line-height:26px;color:#000;white-space:nowrap;overflow:hidden}
iframe{width:${PW}px;height:${PH}px;border:0;background:#fff}
</style></head><body><script>
localStorage.setItem('swr.lang','$Lang');$theme
var V=[$($items -join ',')];
V.forEach(function(v){var c=document.createElement('div');c.className='c';c.innerHTML='<b></b>';c.firstChild.textContent=v.n+' ($Lang, ${PW}px)';var f=document.createElement('iframe');f.src=v.u;
f.onload=function(){setTimeout(function(){try{var d=f.contentWindow.document;d.documentElement.style.scrollBehavior='auto';
if(typeof v.y==='string'&&v.y.indexOf('click:')===0){var ce=d.querySelector(v.y.slice(6));if(ce){ce.click();}else{c.firstChild.textContent+=' [no click target]';}}
else if(typeof v.y==='string'){var pp=v.y.split('~'),el=d.querySelectorAll(pp[0])[+(pp[1]||0)];if(el){var r=el.getBoundingClientRect();f.contentWindow.scrollTo(0,r.top+f.contentWindow.scrollY-70);}else{c.firstChild.textContent+=' [not found]';}}
else{f.contentWindow.scrollTo(0,v.y);}}catch(e){c.firstChild.textContent+=' ['+e.message+']';}},1500);};
c.appendChild(f);document.body.appendChild(c);});
</script></body></html>
"@
$wrap = Join-Path $work ("views-" + [guid]::NewGuid().ToString("N").Substring(0, 8) + ".html")
Set-Content -LiteralPath $wrap -Encoding utf8 -Value $html
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outPath = if ([System.IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location).Path $Out }
$a = @("--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=$work\profile", "--hide-scrollbars", "--window-size=$W,$H", "--virtual-time-budget=12000", "--allow-file-access-from-files", "--screenshot=$outPath", ([System.Uri]$wrap).AbsoluteUri)
Start-Process -FilePath $edge -ArgumentList $a -NoNewWindow -Wait -RedirectStandardError (Join-Path $work "edge-err.txt") -RedirectStandardOutput (Join-Path $work "edge-out.txt") | Out-Null
Remove-Item -LiteralPath $wrap -Confirm:$false
if (Test-Path -LiteralPath $outPath) { "saved $outPath ($W x $H)" } else { "NO SCREENSHOT" }
