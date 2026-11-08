Add-Type -AssemblyName System.Drawing

$imgZip = [System.Drawing.Bitmap]::FromFile("C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\scratch\zip_extracted\29_gamma_stimulation.png")
Write-Host "29_gamma_stimulation is $($imgZip.Width) x $($imgZip.Height)"

$minX = 1000; $maxX = 0; $minY = 1000; $maxY = 0;
for ($y = 0; $y -lt $imgZip.Height; $y++) {
    for ($x = 0; $x -lt $imgZip.Width; $x++) {
        $p = $imgZip.GetPixel($x, $y)
        # detect card border or content
        if ($p.R -gt 25 -or $p.G -gt 25 -or $p.B -gt 35) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}
Write-Host "Non-black content in 29_gamma_stimulation: X=$minX..$maxX (w=$($maxX-$minX+1)), Y=$minY..$maxY (h=$($maxY-$minY+1))"

# Let's crop exactly that content
$rect = New-Object System.Drawing.Rectangle($minX, $minY, $maxX - $minX + 1, $maxY - $minY + 1)
$crop = $imgZip.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$crop.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_zip_card.png", [System.Drawing.Imaging.ImageFormat]::Png)
$crop.Dispose()
$imgZip.Dispose()
Write-Host "Saved gamma_zip_card.png"
