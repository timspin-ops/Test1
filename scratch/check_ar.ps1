Add-Type -AssemblyName System.Drawing

$imgAR = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\assets\icons\alpha_relaxation.png")
Write-Host "alpha_relaxation is $($imgAR.Width) x $($imgAR.Height)"

# Inspect bottom 5 rows of alpha_relaxation.png
for ($y = $imgAR.Height - 5; $y -lt $imgAR.Height; $y++) {
    $c = 0
    for ($x = 0; $x -lt $imgAR.Width; $x++) {
        $p = $imgAR.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "AR y=$y has $c border pixels"
}
$imgAR.Dispose()
