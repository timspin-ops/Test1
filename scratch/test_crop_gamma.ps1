Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png")
Write-Host "gamma_raw_sheet_area is $($img.Width) x $($img.Height)"

# In gamma_raw_sheet_area.png:
# Let's find the card's bounding rectangle by testing pixels
# We know the card is centered in this crop
for ($y = 0; $y -lt $img.Height; $y++) {
    for ($x = 0; $x -lt $img.Width; $x++) {
        $p = $img.GetPixel($x, $y)
        # card border
        if ($p.B -gt 120 -and $p.G -gt 70) {
            # Let's check left and right borders of the card
            # card left border is around x=10..30
            # card right border is around x=130..155
        }
    }
}

# Let's crop a few test rectangles around the card:
# Box top is at y=11 (which is 475 + 11 = 486)
# Box bottom is at y=86 (which is 475 + 86 = 561)
# Box left is around x=13 (680 + 13 = 693)
# Box right is around x=143 (680 + 143 = 823)

$testRect = New-Object System.Drawing.Rectangle(13, 11, 131, 76)
$c1 = $img.Clone($testRect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$c1.Save("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_crop_test1.png", [System.Drawing.Imaging.ImageFormat]::Png)
$c1.Dispose()

$img.Dispose()
Write-Host "Saved gamma_crop_test1.png"
