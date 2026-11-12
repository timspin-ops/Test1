Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile('assets/icons/auralite_logo_lockup_clean.png')
Write-Host "Width:" $img.Width "Height:" $img.Height
Write-Host "Top-left alpha:" $img.GetPixel(0,0).A
Write-Host "Top-mid alpha:" $img.GetPixel(408,0).A
Write-Host "Bottom-left alpha:" $img.GetPixel(0,245).A
Write-Host "Bottom-mid alpha:" $img.GetPixel(408,245).A
Write-Host "Top-right alpha:" $img.GetPixel(815,0).A
Write-Host "Bottom-right alpha:" $img.GetPixel(815,245).A
$img.Dispose()
