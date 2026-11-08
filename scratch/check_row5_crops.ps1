Add-Type -AssemblyName System.Drawing

$sheetPath = "C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\.user_uploaded\media_1793209741965_5b64a52b.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($sheetPath)

# Col 4 is alpha_relaxation, Col 5 is gamma_stimulation
# Let's see the crop rect that was used for alpha_relaxation in crop_36_perfect_tight.ps1
# Let's save a crop of alpha_relaxation and gamma_stimulation side by side
$rectAlpha = New-Object System.Drawing.Rectangle(520, 480, 160, 95)
$cAlpha = $bmp.Clone($rectAlpha, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$cAlpha.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\alpha_raw_sheet.png", [System.Drawing.Imaging.ImageFormat]::Png)
$cAlpha.Dispose()

$bmp.Dispose()
Write-Host "Saved alpha_raw_sheet.png"
