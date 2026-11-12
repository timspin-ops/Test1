Add-Type -AssemblyName System.Drawing

$srcLockup = 'C:/Users/timsp/.gemini/antigravity/brain/ebc6514b-cc51-437b-9140-d5ce2a368743/auralite_logo_lockup_1794493849097.jpg'
$imgLockup = [System.Drawing.Image]::FromFile($srcLockup)

# 1. Save lockup as PNG in assets
if (-not (Test-Path 'assets/icons')) { New-Item -ItemType Directory -Path 'assets/icons' -Force }
if (-not (Test-Path 'www/assets/icons')) { New-Item -ItemType Directory -Path 'www/assets/icons' -Force }
$imgLockup.Save('assets/icons/auralite_logo_lockup.png', [System.Drawing.Imaging.ImageFormat]::Png)
$imgLockup.Save('www/assets/icons/auralite_logo_lockup.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host 'Saved auralite_logo_lockup.png'

# 2. Extract emblem icon (soundwave + ear glyph) for square 1024x1024 app icon
$iconBmp = New-Object System.Drawing.Bitmap 1024, 1024
$g = [System.Drawing.Graphics]::FromImage($iconBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$bgColor = [System.Drawing.Color]::FromArgb(255, 7, 19, 34) # #071322
$g.Clear($bgColor)

# Crop region of glyph: x: 90, y: 370, w: 280, h: 290
# Draw centered onto 1024x1024 canvas with comfortable margin (680x680)
$srcRect = New-Object System.Drawing.Rectangle 90, 370, 280, 290
$destRect = New-Object System.Drawing.Rectangle 172, 172, 680, 680
$g.DrawImage($imgLockup, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()

$iconBmp.Save('assets/icons/auralite_icon_1024.png', [System.Drawing.Imaging.ImageFormat]::Png)
$iconBmp.Save('www/assets/icons/auralite_icon_1024.png', [System.Drawing.Imaging.ImageFormat]::Png)
$iconBmp.Save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host 'Saved iOS App Store Icon AppIcon-512@2x.png (1024x1024)'

# 3. Create iOS 2732x2732 Splash Screen with centered logo lockup
$splashBmp = New-Object System.Drawing.Bitmap 2732, 2732
$gSplash = [System.Drawing.Graphics]::FromImage($splashBmp)
$gSplash.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gSplash.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$gSplash.Clear($bgColor)

$splashLogoSize = 1600
$splashX = [int]((2732 - $splashLogoSize) / 2)
$splashY = [int]((2732 - $splashLogoSize) / 2)
$gSplash.DrawImage($imgLockup, $splashX, $splashY, $splashLogoSize, $splashLogoSize)
$gSplash.Dispose()

$splashPath = 'ios/App/App/Assets.xcassets/Splash.imageset'
$splashBmp.Save("$splashPath/splash-2732x2732.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$splashPath/splash-2732x2732-1.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$splashPath/splash-2732x2732-2.png", [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host 'Saved iOS Launch Splashes (2732x2732)'

$imgLockup.Dispose()
$iconBmp.Dispose()
$splashBmp.Dispose()
