Add-Type -AssemblyName System.Drawing

# Generate 1024x1024 App Icon PNG (for iOS App Store & PNG fallbacks) matching the new A + glowing orb design
$size = 1024
$bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# 1. Deep navy background (#08111e to #0d1b2e)
$rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point(0, 0)),
    (New-Object System.Drawing.Point($size, $size)),
    [System.Drawing.Color]::FromArgb(255, 8, 17, 30),
    [System.Drawing.Color]::FromArgb(255, 13, 27, 46)
)
$g.FillRectangle($bgBrush, $rect)

# Subtle ambient glow behind center orb
$glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$glowPath.AddEllipse(252, 340, 520, 520)
$glowPgb = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
$glowPgb.CenterColor = [System.Drawing.Color]::FromArgb(95, 34, 211, 238)
$glowPgb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 139, 92, 246))
$g.FillPath($glowPgb, $glowPath)

# 2. Build the rounded "A" chevron path
# Geometry:
# Top apex center: (512, 210), outer radius ~68, inner radius ~28
# Left foot center: (256, 745), cap radius 52
# Right foot center: (768, 745), cap radius 52
# We can draw this cleanly with a thick rounded Pen or exact closed GraphicsPath!
# Wait: using a closed GraphicsPath or high-res Pen with Round LineJoin/Cap:
# Notice in the reference image:
# The left leg and right leg have thickness ~106px (at 1024 scale), with Round start/end caps and a smooth rounded apex!
$chevronPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$chevronPath.AddLines(@(
    (New-Object System.Drawing.PointF(260, 742)),
    (New-Object System.Drawing.PointF(512, 218)),
    (New-Object System.Drawing.PointF(764, 742))
))

$penWidth = 108.0
$pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, $penWidth)
$pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

# Widen path so we can fill it with a multi-stop gradient and add the diagonal facet highlight clipped inside!
$chevronPath.Widen($pen)

# Main gradient across the A chevron (Cyan -> Sky Blue -> Violet)
$chevGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF(200, 760)),
    (New-Object System.Drawing.PointF(824, 760)),
    [System.Drawing.Color]::FromArgb(255, 22, 190, 225),
    [System.Drawing.Color]::FromArgb(255, 168, 85, 247)
)
$cb = New-Object System.Drawing.Drawing2D.ColorBlend(4)
$cb.Positions = @(0.0, 0.35, 0.68, 1.0)
$cb.Colors = @(
    [System.Drawing.Color]::FromArgb(255, 24, 188, 224),
    [System.Drawing.Color]::FromArgb(255, 38, 214, 255),
    [System.Drawing.Color]::FromArgb(255, 79, 134, 247),
    [System.Drawing.Color]::FromArgb(255, 168, 85, 247)
)
$chevGrad.InterpolationColors = $cb
$g.FillPath($chevGrad, $chevronPath)

# Diagonal bright cyan facet on the upper-middle left leg (clipped to chevronPath)
$state = $g.Save()
$g.SetClip($chevronPath)
$facetPoly = New-Object System.Drawing.Drawing2D.GraphicsPath
$facetPoly.AddPolygon(@(
    (New-Object System.Drawing.PointF(180, 620)),
    (New-Object System.Drawing.PointF(465, 140)),
    (New-Object System.Drawing.PointF(575, 140)),
    (New-Object System.Drawing.PointF(385, 520))
))
$facetBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF(260, 560)),
    (New-Object System.Drawing.PointF(520, 180)),
    [System.Drawing.Color]::FromArgb(145, 72, 242, 255),
    [System.Drawing.Color]::FromArgb(30, 56, 189, 248)
)
$g.FillPath($facetBrush, $facetPoly)
$g.Restore($state)

# 3. Outer halo around the central Orb
$orbGlowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$orbGlowPath.AddEllipse(352, 475, 320, 320)
$orbGlowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($orbGlowPath)
$orbGlowBrush.CenterColor = [System.Drawing.Color]::FromArgb(140, 56, 225, 255)
$orbGlowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 147, 51, 234))
$g.FillPath($orbGlowBrush, $orbGlowPath)

# 4. Central 3D Orb (center 512, 635, radius 86 -> diameter 172)
$orbRect = New-Object System.Drawing.RectangleF(426, 549, 172, 172)
$orbPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$orbPath.AddEllipse($orbRect)

# Base linear gradient for orb (top-left bright cyan to bottom-right violet)
$orbLin = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF(435, 555)),
    (New-Object System.Drawing.PointF(590, 715)),
    [System.Drawing.Color]::FromArgb(255, 145, 250, 255),
    [System.Drawing.Color]::FromArgb(255, 168, 85, 247)
)
$orbCb = New-Object System.Drawing.Drawing2D.ColorBlend(4)
$orbCb.Positions = @(0.0, 0.30, 0.70, 1.0)
$orbCb.Colors = @(
    [System.Drawing.Color]::FromArgb(255, 165, 252, 255),
    [System.Drawing.Color]::FromArgb(255, 34, 211, 238),
    [System.Drawing.Color]::FromArgb(255, 96, 145, 250),
    [System.Drawing.Color]::FromArgb(255, 176, 102, 252)
)
$orbLin.InterpolationColors = $orbCb
$g.FillPath($orbLin, $orbPath)

# Specular 3D highlight on top-left of orb
$specPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$specPath.AddEllipse(436, 556, 110, 110)
$specBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($specPath)
$specBrush.CenterPoint = New-Object System.Drawing.PointF(476, 592)
$specBrush.CenterColor = [System.Drawing.Color]::FromArgb(190, 230, 255, 255)
$specBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 34, 211, 238))
$g.FillPath($specBrush, $specPath)

$g.Dispose()

# Save to all icon destinations
$paths = @(
    "c:\Users\timsp\OneDrive\Desktop\Test1\assets\icons\auralite_icon_1024.png",
    "c:\Users\timsp\OneDrive\Desktop\Test1\www\assets\icons\auralite_icon_1024.png",
    "c:\Users\timsp\OneDrive\Desktop\Test1\ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png"
)
foreach ($p in $paths) {
    $dir = [System.IO.Path]::GetDirectoryName($p)
    if (Test-Path $dir) {
        $bmp.Save($p, [System.Drawing.Imaging.ImageFormat]::Png)
        Write-Output "Saved: $p"
    }
}

# Also save iOS native Splash.imageset (2732x2732) with the new A + orb centered on deep navy
$splashDir = "c:\Users\timsp\OneDrive\Desktop\Test1\ios\App\App\Assets.xcassets\Splash.imageset"
if (Test-Path $splashDir) {
    $sSize = 2732
    $sBmp = New-Object System.Drawing.Bitmap($sSize, $sSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $sg = [System.Drawing.Graphics]::FromImage($sBmp)
    $sg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $sg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $sg.Clear([System.Drawing.Color]::FromArgb(255, 8, 17, 30))
    $destRect = New-Object System.Drawing.Rectangle(986, 986, 760, 760)
    $sg.DrawImage($bmp, $destRect)
    $sg.Dispose()
    foreach ($sf in @("splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png")) {
        $sp = Join-Path $splashDir $sf
        $sBmp.Save($sp, [System.Drawing.Imaging.ImageFormat]::Png)
        Write-Output "Saved Splash: $sp"
    }
    $sBmp.Dispose()
}

$bmp.Dispose()
