Add-Type -AssemblyName System.Drawing
$bytes = [System.IO.File]::ReadAllBytes('assets/icons/auralite_logo_lockup.png')
$ms = New-Object System.IO.MemoryStream($bytes, 0, $bytes.Length)
$src = [System.Drawing.Image]::FromStream($ms)
$w = $src.Width
$h = $src.Height

# Let's inspect rows/cols with significant luminance (> 50)
$brightCols = @()
$brightRows = @()

for ($y = 0; $y -lt $h; $y += 4) {
    for ($x = 0; $x -lt $w; $x += 4) {
        $c = $src.GetPixel($x, $y)
        # Background is R=6, G=22, B=38
        if ($c.R -gt 25 -or $c.G -gt 45 -or $c.B -gt 60) {
            $brightCols += $x
            $brightRows += $y
        }
    }
}

$minX = ($brightCols | Measure-Object -Minimum).Minimum
$maxX = ($brightCols | Measure-Object -Maximum).Maximum
$minY = ($brightRows | Measure-Object -Minimum).Minimum
$maxY = ($brightRows | Measure-Object -Maximum).Maximum

Write-Host "Actual Bright Content Bounding Box: minX=$minX, minY=$minY, maxX=$maxX, maxY=$maxY"
$cw = ($maxX - $minX) + 1
$ch = ($maxY - $minY) + 1
Write-Host "Content Width=$cw, Height=$ch"

$src.Dispose()
$ms.Dispose()
