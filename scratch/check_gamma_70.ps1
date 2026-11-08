Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png")

for ($y = 68; $y -le 78; $y++) {
    $c = 0
    for ($x = 30; $x -le 120; $x++) {
        $p = $img.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "gamma_raw y=$y has $c border pixels"
}
$img.Dispose()
