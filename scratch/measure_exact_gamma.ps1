Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png")

# Let's inspect rows around y=11..14 (top) and y=83..87 (bottom)
Write-Host "--- TOP BORDER SCAN ---"
for ($y = 10; $y -le 16; $y++) {
    $c = 0
    for ($x = 30; $x -le 120; $x++) {
        $p = $img.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "y=$y has $c border pixels"
}

Write-Host "--- BOTTOM BORDER SCAN ---"
for ($y = 82; $y -le 88; $y++) {
    $c = 0
    for ($x = 30; $x -le 120; $x++) {
        $p = $img.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "y=$y has $c border pixels"
}

Write-Host "--- LEFT BORDER SCAN ---"
for ($x = 10; $x -le 18; $x++) {
    $c = 0
    for ($y = 25; $y -le 70; $y++) {
        $p = $img.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "x=$x has $c border pixels"
}

Write-Host "--- RIGHT BORDER SCAN ---"
for ($x = 138; $x -le 146; $x++) {
    $c = 0
    for ($y = 25; $y -le 70; $y++) {
        $p = $img.GetPixel($x, $y)
        if ($p.B -gt 100 -and $p.G -gt 50) { $c++ }
    }
    Write-Host "x=$x has $c border pixels"
}

$img.Dispose()
