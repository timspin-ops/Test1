Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile('assets/icons/auralite_logo_transparent.png')

$minX = $img.Width
$maxX = 0
$minY = $img.Height
$maxY = 0

for ($y = 0; $y -lt $img.Height; $y++) {
    for ($x = 0; $x -lt $img.Width; $x++) {
        if ($img.GetPixel($x, $y).A -gt 10) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}

Write-Host "Bounding box: minX=$minX, minY=$minY, maxX=$maxX, maxY=$maxY"
$cropW = ($maxX - $minX) + 1
$cropH = ($maxY - $minY) + 1
Write-Host "Width=$cropW, Height=$cropH"

# Let's add 20px padding around it
$pad = 24
$finalW = $cropW + ($pad * 2)
$finalH = $cropH + ($pad * 2)

$croppedBmp = New-Object System.Drawing.Bitmap $finalW, $finalH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($croppedBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

$srcR = New-Object System.Drawing.Rectangle $minX, $minY, $cropW, $cropH
$dstR = New-Object System.Drawing.Rectangle $pad, $pad, $cropW, $cropH
$g.DrawImage($img, $dstR, $srcR, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()

$croppedBmp.Save('assets/icons/auralite_logo_transparent.png', [System.Drawing.Imaging.ImageFormat]::Png)
$croppedBmp.Save('www/assets/icons/auralite_logo_transparent.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved tightly cropped auralite_logo_transparent.png ($finalW x $finalH)"

$img.Dispose()
$croppedBmp.Dispose()
