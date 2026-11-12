Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile('assets/icons/auralite_logo_lockup.png')
Write-Host "Corner pixel (0,0):" $img.GetPixel(0,0)
Write-Host "Top mid (512, 10):" $img.GetPixel(512,10)
Write-Host "Bottom corner (1023, 1023):" $img.GetPixel(1023,1023)
$img.Dispose()
