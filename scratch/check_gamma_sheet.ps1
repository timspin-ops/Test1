Add-Type -AssemblyName System.Drawing

$sheetPath = "C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\.user_uploaded\media_1793209741965_5b64a52b.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($sheetPath)

# Row 5 (index 4) Col 5 (index 4)
# Let's save a wide crop around row 5, col 5 so we can see the exact bounding box and what was cut off
# x is around 685..835, y is around 480..580
$rect = New-Object System.Drawing.Rectangle(680, 475, 160, 100)
$crop = $bmp.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$crop.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png", [System.Drawing.Imaging.ImageFormat]::Png)
$crop.Dispose()
$bmp.Dispose()
Write-Host "Saved scratch/gamma_raw_sheet_area.png"
