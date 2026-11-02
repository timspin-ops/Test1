Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_raw_sheet_area.png")

for ($y = 78; $y -le 89; $y++) {
    $pCenter = $img.GetPixel(70, $y)
    $pLeft = $img.GetPixel(30, $y)
    $pRight = $img.GetPixel(110, $y)
    Write-Host "y=$y | Center RGB=($($pCenter.R),$($pCenter.G),$($pCenter.B)) | Left RGB=($($pLeft.R),$($pLeft.G),$($pLeft.B)) | Right RGB=($($pRight.R),$($pRight.G),$($pRight.B))"
}
$img.Dispose()
