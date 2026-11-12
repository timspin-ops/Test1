Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile('assets/icons/auralite_logo_transparent.png')
Write-Host "Corner (0,0) Alpha:" $img.GetPixel(0,0).A
Write-Host "Top edge (512,0) Alpha:" $img.GetPixel(512,0).A
Write-Host "Left edge (0,512) Alpha:" $img.GetPixel(0,512).A
Write-Host "Right edge (1023,512) Alpha:" $img.GetPixel(1023,512).A
Write-Host "Bottom edge (512,1023) Alpha:" $img.GetPixel(512,1023).A
$img.Dispose()
