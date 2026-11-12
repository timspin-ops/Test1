Add-Type -AssemblyName System.Drawing

$bytes = [System.IO.File]::ReadAllBytes('assets/icons/auralite_logo_lockup.png')
$ms = New-Object System.IO.MemoryStream($bytes, 0, $bytes.Length)
$src = [System.Drawing.Image]::FromStream($ms)

# Crop coordinates with nice margins around glow
$cropX = 100
$cropY = 385
$cropW = 816
$cropH = 246

$outBmp = New-Object System.Drawing.Bitmap $cropW, $cropH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Background color in lockup is R=6, G=22, B=38
$bgR = 6.0
$bgG = 22.0
$bgB = 38.0

for ($y = 0; $y -lt $cropH; $y++) {
    $srcY = $cropY + $y
    for ($x = 0; $x -lt $cropW; $x++) {
        $srcX = $cropX + $x
        $c = $src.GetPixel($srcX, $srcY)

        $dr = [Math]::Max(0, [double]$c.R - $bgR)
        $dg = [Math]::Max(0, [double]$c.G - $bgG)
        $db = [Math]::Max(0, [double]$c.B - $bgB)
        $lift = [Math]::Max($dr, [Math]::Max($dg, $db))

        if ($lift -le 3.5) {
            # Completely transparent
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } elseif ($lift -lt 30.0) {
            # Feathered edge for glowing aura
            $alpha = [int]([Math]::Min(255.0, ($lift / 30.0) * 255.0))
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $c.R, $c.G, $c.B))
        } else {
            # Full opacity
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $c.R, $c.G, $c.B))
        }
    }
}

$outBmp.Save('assets/icons/auralite_logo_lockup_clean.png', [System.Drawing.Imaging.ImageFormat]::Png)
$outBmp.Save('www/assets/icons/auralite_logo_lockup_clean.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved auralite_logo_lockup_clean.png: $cropW x $cropH"

$src.Dispose()
$ms.Dispose()
$outBmp.Dispose()
