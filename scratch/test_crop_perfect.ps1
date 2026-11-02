Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png")

# x=13, y=12, w=128, h=74
$rect = New-Object System.Drawing.Rectangle(13, 12, 128, 74)
$c = $img.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$c.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_crop_perfect.png", [System.Drawing.Imaging.ImageFormat]::Png)
$c.Dispose()
$img.Dispose()
Write-Host "Saved gamma_crop_perfect.png"
