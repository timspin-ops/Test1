Add-Type -AssemblyName System.Drawing

$sheetPath = "C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\.user_uploaded\media_1793209741965_5b64a52b.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($sheetPath)

# In the raw sheet area:
# X is between 680 and 840
# Y is between 475 and 575
# Let's inspect the exact lines
# The top edge of the card box:
# Let's find rows where the bright cyan border of the box appears
for ($y = 480; $y -le 570; $y++) {
    $rowBrightCount = 0
    for ($x = 690; $x -le 830; $x++) {
        $p = $bmp.GetPixel($x, $y)
        # Check for cyan border (high B and G)
        if ($p.B -gt 150 -and $p.G -gt 100) {
            $rowBrightCount++
        }
    }
    if ($rowBrightCount -gt 10) {
        Write-Host "Y=$y has $rowBrightCount cyan pixels"
    }
}
$bmp.Dispose()
