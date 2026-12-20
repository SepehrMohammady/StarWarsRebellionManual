# Cuts a picture out of a photo or image file and saves it as a new JPEG or PNG.
# The phone's orientation flag is applied first, and the output carries no metadata
# (no camera details, no GPS location), so it is safe to publish.
#
# Usage (PowerShell):
#   .\photo.ps1 -In <photo> -Out <file.jpg|png> [-Crop x0,y0,x1,y1] [-Angle deg] [-Turn 0|90|180|270]
#               [-Width px] [-Quality 85] [-Gain 1.0] [-Lift 0]
#   -Crop     rectangle as fractions (0..1) of the upright photo; default: the whole photo
#   -Angle    straightens the photo first: turns it this many degrees clockwise around the crop's centre
#   -Turn     turns the result clockwise by a quarter-turn multiple (to stand a sideways sheet upright)
#   -Width    resizes the result to this width (keeps the proportions)
#   -Gain     multiplies the colours (1.1 = 10% brighter); -Lift adds to them (0.02 = lifts the blacks a little)
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out,
  [double[]]$Crop = @(0, 0, 1, 1),
  [double]$Angle = 0,
  [int]$Turn = 0,
  [int]$Width = 0,
  [int]$Quality = 85,
  [double]$Gain = 1.0,
  [double]$Lift = 0
)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile((Resolve-Path -LiteralPath $In).Path)
try {
  # 1. Stand the photo upright as the camera meant it (EXIF orientation).
  $o = 1
  if ($src.PropertyIdList -contains 0x0112) { $o = [BitConverter]::ToUInt16($src.GetPropertyItem(0x0112).Value, 0) }
  $flip = @{ 2 = 'RotateNoneFlipX'; 3 = 'Rotate180FlipNone'; 4 = 'Rotate180FlipX'; 5 = 'Rotate90FlipX'; 6 = 'Rotate90FlipNone'; 7 = 'Rotate270FlipX'; 8 = 'Rotate270FlipNone' }
  if ($flip.ContainsKey([int]$o)) { $src.RotateFlip($flip[[int]$o]) }
  $W = $src.Width; $H = $src.Height

  # 2. Cut the rectangle (straightened by -Angle) into a new picture, which has no metadata.
  $x0 = $W * $Crop[0]; $y0 = $H * $Crop[1]; $x1 = $W * $Crop[2]; $y1 = $H * $Crop[3]
  $cw = [int][Math]::Round($x1 - $x0); $ch = [int][Math]::Round($y1 - $y0)
  $cut = New-Object System.Drawing.Bitmap $cw, $ch, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($cut)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.SmoothingMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $g.Clear([System.Drawing.Color]::White)
  $g.TranslateTransform($cw / 2, $ch / 2)
  $g.RotateTransform($Angle)
  $g.TranslateTransform(-($x0 + $x1) / 2, -($y0 + $y1) / 2)
  $ia = New-Object System.Drawing.Imaging.ImageAttributes
  $ia.SetWrapMode('TileFlipXY')
  if ($Gain -ne 1.0 -or $Lift -ne 0) {
    $m = New-Object System.Drawing.Imaging.ColorMatrix
    $m.Matrix00 = $Gain; $m.Matrix11 = $Gain; $m.Matrix22 = $Gain; $m.Matrix33 = 1; $m.Matrix44 = 1
    $m.Matrix40 = $Lift; $m.Matrix41 = $Lift; $m.Matrix42 = $Lift
    $ia.SetColorMatrix($m)
  }
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $W, $H), 0, 0, $W, $H, [System.Drawing.GraphicsUnit]::Pixel, $ia)
  $g.Dispose()

  # 3. Quarter-turn and resize.
  $turns = @{ 90 = 'Rotate90FlipNone'; 180 = 'Rotate180FlipNone'; 270 = 'Rotate270FlipNone' }
  if ($turns.ContainsKey($Turn)) { $cut.RotateFlip($turns[$Turn]) }
  $res = $cut
  if ($Width -gt 0 -and $Width -ne $cut.Width) {
    $nh = [int][Math]::Round($cut.Height * $Width / $cut.Width)
    $res = New-Object System.Drawing.Bitmap $Width, $nh, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($res)
    $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
    $ia2 = New-Object System.Drawing.Imaging.ImageAttributes
    $ia2.SetWrapMode('TileFlipXY')
    $g.DrawImage($cut, (New-Object System.Drawing.Rectangle 0, 0, $Width, $nh), 0, 0, $cut.Width, $cut.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia2)
    $g.Dispose(); $cut.Dispose()
  }

  # 4. Save.
  $outPath = if ([System.IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location).Path $Out }
  if ($Out -match '\.png$') {
    $res.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  } else {
    $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $ps = New-Object System.Drawing.Imaging.EncoderParameters 1
    $ps.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$Quality)
    $res.Save($outPath, $enc, $ps)
  }
  "ok $Out $($res.Width)x$($res.Height)"
  $res.Dispose()
} finally { $src.Dispose() }
