# Makes the tab and home-screen icons from the Star Wars logo: the logo in Star Wars yellow on black.
# Usage (PowerShell):  .\tools\logoicons.ps1
# Reads  ..\field-manual\assets\img\star-wars-logo.png   (black letters on transparent)
# Writes ..\field-manual\assets\img\favicon-sw-32.png, favicon-sw-64.png and apple-touch-icon-sw.png (180 px)
Add-Type -AssemblyName System.Drawing
$img = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) "field-manual\assets\img"
$logo = [System.Drawing.Image]::FromFile((Join-Path $img "star-wars-logo.png"))
try {
  # recolour: replace the black with Star Wars yellow (#FFE81F) and keep the letters' soft edges
  $m = New-Object System.Drawing.Imaging.ColorMatrix
  $m.Matrix00 = 0; $m.Matrix11 = 0; $m.Matrix22 = 0; $m.Matrix33 = 1; $m.Matrix44 = 1
  $m.Matrix40 = 1; $m.Matrix41 = 232 / 255; $m.Matrix42 = 31 / 255
  $ia = New-Object System.Drawing.Imaging.ImageAttributes
  $ia.SetColorMatrix($m)
  $jobs = @(
    @{ n = 32; f = "favicon-sw-32.png"; r = 6; pad = 1 },
    @{ n = 64; f = "favicon-sw-64.png"; r = 12; pad = 3 },
    @{ n = 180; f = "apple-touch-icon-sw.png"; r = 0; pad = 14 }   # phones round the corners themselves
  )
  foreach ($job in $jobs) {
    $n = $job.n
    $bmp = New-Object System.Drawing.Bitmap $n, $n, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
    $g.Clear([System.Drawing.Color]::Transparent)
    $black = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::Black)
    if ($job.r -gt 0) {
      $d = 2 * $job.r; $p = New-Object System.Drawing.Drawing2D.GraphicsPath
      $p.AddArc(0, 0, $d, $d, 180, 90); $p.AddArc($n - $d - 1, 0, $d, $d, 270, 90)
      $p.AddArc($n - $d - 1, $n - $d - 1, $d, $d, 0, 90); $p.AddArc(0, $n - $d - 1, $d, $d, 90, 90); $p.CloseFigure()
      $g.FillPath($black, $p)
    } else { $g.FillRectangle($black, 0, 0, $n, $n) }
    $w = $n - 2 * $job.pad; $h = [Math]::Round($w * $logo.Height / $logo.Width)
    $dest = New-Object System.Drawing.Rectangle ([int]$job.pad), ([int][Math]::Round(($n - $h) / 2)), ([int]$w), ([int]$h)
    $g.DrawImage($logo, $dest, 0, 0, $logo.Width, $logo.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia)
    $g.Dispose()
    $bmp.Save((Join-Path $img $job.f), [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    "ok " + $job.f + " " + $n + "x" + $n
  }
} finally { $logo.Dispose() }
