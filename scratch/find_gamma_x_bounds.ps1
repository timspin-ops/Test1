Add-Type -AssemblyName System.Drawing

$sheetPath = "C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\.user_uploaded\media_1793209741965_5b64a52b.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($sheetPath)

# Between Y=486 and Y=561
for ($x = 680; $x -le 840; $x++) {
    $colBrightCount = 0
    for ($y = 488; $y -le 559; $y++) {
        $p = $bmp.GetPixel($x, $y)
        if ($p.B -gt 150 -and $p.G -gt 100) {
            $colBrightCount++
        }
    }
    if ($colBrightCount -gt 5) {
        Write-Host "X=$x has $colBrightCount cyan pixels"
    }
}
$bmp.Dispose()
