Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Bitmap]::FromFile('assets/icons/auralite_logo_lockup.png')
$w = $src.Width
$h = $src.Height

$outBmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Background color in lockup is roughly R=6, G=22, B=38
$bgR = 6.0
$bgG = 22.0
$bgB = 38.0

for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
        $c = $src.GetPixel($x, $y)
        
        # Color difference from background
        $dr = [Math]::Max(0, [double]$c.R - $bgR)
        $dg = [Math]::Max(0, [double]$c.G - $bgG)
        $db = [Math]::Max(0, [double]$c.B - $bgB)
        
        # Maximum channel lift over dark background
        $lift = [Math]::Max($dr, [Math]::Max($dg, $db))
        
        if ($lift -le 3.0) {
            # Pure background pixel -> completely transparent
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } elseif ($lift -lt 35.0) {
            # Smooth feathering / anti-aliasing edge
            $alpha = [int]([Math]::Min(255.0, ($lift / 35.0) * 255.0))
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $c.R, $c.G, $c.B))
        } else {
            # Solid foreground pixel (letters, glowing ear, soundwave)
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $c.R, $c.G, $c.B))
        }
    }
}

$outBmp.Save('assets/icons/auralite_logo_transparent.png', [System.Drawing.Imaging.ImageFormat]::Png)
$outBmp.Save('www/assets/icons/auralite_logo_transparent.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved auralite_logo_transparent.png"

$src.Dispose()
$outBmp.Dispose()
