Add-Type -AssemblyName System.Drawing

$bytes = [System.IO.File]::ReadAllBytes('assets/icons/auralite_logo_lockup_clean.png')
$ms = New-Object System.IO.MemoryStream($bytes, 0, $bytes.Length)
$img = [System.Drawing.Bitmap]::FromStream($ms)
$w = $img.Width
$h = $img.Height

$out = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Text region is approximately x >= 300
# Gradient stops across x = 320 to 780:
# 0% (x=320): #6ee7b7 (R=110, G=231, B=183)
# 45% (x=530): #38bdf8 (R=56, G=189, B=248)
# 100% (x=780): #c084fc (R=192, G=132, B=252)

function InterpolateColor($t) {
    if ($t -le 0.45) {
        $p = $t / 0.45
        $r = [int](110 + (56 - 110) * $p)
        $g = [int](231 + (189 - 231) * $p)
        $b = [int](183 + (248 - 183) * $p)
    } else {
        $p = ($t - 0.45) / 0.55
        $r = [int](56 + (192 - 56) * $p)
        $g = [int](189 + (132 - 189) * $p)
        $b = [int](248 + (252 - 248) * $p)
    }
    return @($r, $g, $b)
}

for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
        $c = $img.GetPixel($x, $y)
        if ($c.A -eq 0) {
            $out.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
            continue
        }

        # Keep the emblem (x < 290) as its original beautiful colors
        if ($x -lt 290) {
            $out.SetPixel($x, $y, $c)
            continue
        }

        # Text region (x >= 290)
        $t = [Math]::Max(0.0, [Math]::Min(1.0, ($x - 310) / 470.0))
        $grad = InterpolateColor $t

        # Modulate original brightness (white text) with the gradient color
        # Blend a bit of pure white at the core (68% gradient color + 32% white) for crisp readability
        $brightness = [Math]::Max($c.R, [Math]::Max($c.G, $c.B)) / 255.0
        $finalR = [int]([Math]::Min(255.0, ($grad[0] * 0.72 + 255 * 0.28) * $brightness))
        $finalG = [int]([Math]::Min(255.0, ($grad[1] * 0.72 + 255 * 0.28) * $brightness))
        $finalB = [int]([Math]::Min(255.0, ($grad[2] * 0.72 + 255 * 0.28) * $brightness))

        $out.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($c.A, $finalR, $finalG, $finalB))
    }
}

$img.Dispose()
$ms.Dispose()

$out.Save('assets/icons/auralite_logo_lockup_clean.png', [System.Drawing.Imaging.ImageFormat]::Png)
$out.Save('www/assets/icons/auralite_logo_lockup_clean.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Successfully saved colorful auralite_logo_lockup_clean.png"

# Also update the iOS launch splash images so they reflect the colorful text too!
$splashBmp = New-Object System.Drawing.Bitmap 2732, 2732
$g = [System.Drawing.Graphics]::FromImage($splashBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$bgColor = [System.Drawing.Color]::FromArgb(255, 6, 22, 38)
$g.Clear($bgColor)

$destW = 1400
$destH = [int]($destW * ($out.Height / $out.Width))
$destX = [int]((2732 - $destW) / 2)
$destY = [int]((2732 - $destH) / 2)

$g.DrawImage($out, $destX, $destY, $destW, $destH)
$g.Dispose()

$splashPath = 'ios/App/App/Assets.xcassets/Splash.imageset'
$splashBmp.Save("$splashPath/splash-2732x2732.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$splashPath/splash-2732x2732-1.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$splashPath/splash-2732x2732-2.png", [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Updated iOS launch splashes with colorful logo."

$out.Dispose()
$splashBmp.Dispose()
