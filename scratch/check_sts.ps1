Add-Type -AssemblyName System.Drawing

$imgSTS = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\assets\icons\sound_therapy_suite.png")
Write-Host "sound_therapy_suite is $($imgSTS.Width) x $($imgSTS.Height)"

# Inspect bottom 5 rows of sound_therapy_suite.png
for ($y = $imgSTS.Height - 5; $y -lt $imgSTS.Height; $y++) {
    $c = 0
    for ($x = 0; $x -lt $imgSTS.Width; $x++) {
        $p = $imgSTS.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "STS y=$y has $c border pixels"
}
$imgSTS.Dispose()
