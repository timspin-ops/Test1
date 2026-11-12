Add-Type -AssemblyName System.Drawing

$cleanLockup = [System.Drawing.Image]::FromFile('assets/icons/auralite_logo_lockup_clean.png')

$splashBmp = New-Object System.Drawing.Bitmap 2732, 2732
$g = [System.Drawing.Graphics]::FromImage($splashBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$bgColor = [System.Drawing.Color]::FromArgb(255, 6, 22, 38) # #061626
$g.Clear($bgColor)

# Draw clean horizontal lockup centered (e.g. width 1400, height proportional)
$destW = 1400
$destH = [int]($destW * ($cleanLockup.Height / $cleanLockup.Width))
$destX = [int]((2732 - $destW) / 2)
$destY = [int]((2732 - $destH) / 2)

$g.DrawImage($cleanLockup, $destX, $destY, $destW, $destH)
$g.Dispose()

$splashPath = 'ios/App/App/Assets.xcassets/Splash.imageset'
$splashBmp.Save("$splashPath/splash-2732x2732.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$splashPath/splash-2732x2732-1.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$splashPath/splash-2732x2732-2.png", [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Updated iOS launch splashes to 2732x2732 with clean logo."

$cleanLockup.Dispose()
$splashBmp.Dispose()
