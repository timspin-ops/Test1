Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png")

# Test y=13..84 (h=72)
$rect = New-Object System.Drawing.Rectangle(13, 13, 128, 72)
$c = $img.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$c.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_crop_test2.png", [System.Drawing.Imaging.ImageFormat]::Png)
$c.Dispose()

# Test y=13..83 (h=71)
$rect2 = New-Object System.Drawing.Rectangle(13, 13, 128, 71)
$c2 = $img.Clone($rect2, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$c2.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_crop_test3.png", [System.Drawing.Imaging.ImageFormat]::Png)
$c2.Dispose()

$img.Dispose()
