Add-Type -AssemblyName System.Drawing

$imgZip = [System.Drawing.Bitmap]::FromFile("C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\scratch\zip_extracted\29_gamma_stimulation.png")

[int]$minX = 164
[int]$minY = 216
[int]$w = 183
[int]$h = 79

$rect = New-Object System.Drawing.Rectangle($minX, $minY, $w, $h)
$crop = $imgZip.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$crop.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_zip_card.png", [System.Drawing.Imaging.ImageFormat]::Png)
$crop.Dispose()
$imgZip.Dispose()
Write-Host "Saved gamma_zip_card.png"
