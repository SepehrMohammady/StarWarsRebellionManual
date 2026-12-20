# Makes the site's Star Wars logo pictures, in Star Wars yellow (#FFE81F), from the black master logo.
# Usage (PowerShell):  .\tools\logoicons.ps1
# Reads  source\art\star-wars-logo.png   (black letters on transparent, 1200 px wide)
# Writes assets\img\star-wars-logo-yellow.png (the home cover, 640 px wide, transparent)
#        assets\img\favicon-sw-32.png, favicon-sw-64.png, apple-touch-icon-sw.png (180 px), on black
#        assets\img\brand-sw.png (the round mark in the top bar, 136 px for a 34 px circle)
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$img = Join-Path (Split-Path -Parent $root) "assets\img"
$logo = [System.Drawing.Image]::FromFile((Join-Path $root "art\star-wars-logo.png"))
try {
  # recolour: replace the black with Star Wars yellow and keep the letters' soft edges
  $m = New-Object System.Drawing.Imaging.ColorMatrix
  $m.Matrix00 = 0; $m.Matrix11 = 0; $m.Matrix22 = 0; $m.Matrix33 = 1; $m.Matrix44 = 1
  $m.Matrix40 = 1; $m.Matrix41 = 232 / 255; $m.Matrix42 = 31 / 255
  $ia = New-Object System.Drawing.Imaging.ImageAttributes
  $ia.SetColorMatrix($m)
  # bg: "none" (transparent, sized to the logo), "round" (rounded square), "square", "disc" (circle)
  $jobs = @(
    @{ w = 640; f = "star-wars-logo-yellow.png"; bg = "none"; pad = 0 },
    @{ n = 32; f = "favicon-sw-32.png"; bg = "round"; r = 6; pad = 1 },
    @{ n = 64; f = "favicon-sw-64.png"; bg = "round"; r = 12; pad = 3 },
    @{ n = 180; f = "apple-touch-icon-sw.png"; bg = "square"; pad = 14 },   # phones round the corners themselves
    @{ n = 136; f = "brand-sw.png"; bg = "disc"; pad = 14 }                 # the logo stays inside the circle
  )
  foreach ($job in $jobs) {
    if ($job.bg -eq "none") { $bw = $job.w; $bh = [int][Math]::Round($job.w * $logo.Height / $logo.Width) } else { $bw = $job.n; $bh = $job.n }
    $bmp = New-Object System.Drawing.Bitmap $bw, $bh, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
    $g.Clear([System.Drawing.Color]::Transparent)
    $black = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::Black)
    $n = $bw
    switch ($job.bg) {
      "disc" { $g.FillEllipse($black, 0, 0, $n - 1, $n - 1) }
      "square" { $g.FillRectangle($black, 0, 0, $n, $n) }
      "round" {
        $d = 2 * $job.r; $p = New-Object System.Drawing.Drawing2D.GraphicsPath
        $p.AddArc(0, 0, $d, $d, 180, 90); $p.AddArc($n - $d - 1, 0, $d, $d, 270, 90)
        $p.AddArc($n - $d - 1, $n - $d - 1, $d, $d, 0, 90); $p.AddArc(0, $n - $d - 1, $d, $d, 90, 90); $p.CloseFigure()
        $g.FillPath($black, $p)
      }
    }
    $w = $bw - 2 * $job.pad; $h = [Math]::Round($w * $logo.Height / $logo.Width)
    $dest = New-Object System.Drawing.Rectangle ([int]$job.pad), ([int][Math]::Round(($bh - $h) / 2)), ([int]$w), ([int]$h)
    $g.DrawImage($logo, $dest, 0, 0, $logo.Width, $logo.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia)
    $g.Dispose()
    $bmp.Save((Join-Path $img $job.f), [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    "ok " + $job.f + " " + $bw + "x" + $bh
  }
} finally { $logo.Dispose() }
