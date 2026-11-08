Add-Type -AssemblyName System.Drawing

$imgAR = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\assets\icons\alpha_relaxation.png")

for ($y = 0; $y -le 10; $y++) {
    $c = 0
    for ($x = 0; $x -lt $imgAR.Width; $x++) {
        $p = $imgAR.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "AR top y=$y has $c border pixels"
}
$imgAR.Dispose()
