Add-Type -AssemblyName System.Drawing

$p1 = 'c:\Users\timsp\OneDrive\Desktop\Tinie\assets\icons\gamma_stimulation.png'
$p2 = 'C:\Users\timsp\.gemini\antigravity\brain\6cd9c47f-fb7d-4ca6-a551-1b9e23d85981\scratch\zip_extracted\29_gamma_stimulation.png'
$pOther = 'c:\Users\timsp\OneDrive\Desktop\Tinie\assets\icons\alpha_relaxation.png'

function Inspect-Bounds($path, $label) {
    $img = [System.Drawing.Bitmap]::FromFile($path)
    Write-Host "$label : $($img.Width) x $($img.Height)"
    
    # Check top row, bottom row, left col, right col
    $topBright = 0; $botBright = 0; $leftBright = 0; $rightBright = 0
    for ($x = 0; $x -lt $img.Width; $x++) {
        $pt = $img.GetPixel($x, 0)
        $pb = $img.GetPixel($x, $img.Height - 1)
        if ($pt.R -gt 30 -or $pt.G -gt 30 -or $pt.B -gt 30) { $topBright++ }
        if ($pb.R -gt 30 -or $pb.G -gt 30 -or $pb.B -gt 30) { $botBright++ }
    }
    for ($y = 0; $y -lt $img.Height; $y++) {
        $pl = $img.GetPixel(0, $y)
        $pr = $img.GetPixel($img.Width - 1, $y)
        if ($pl.R -gt 30 -or $pl.G -gt 30 -or $pl.B -gt 30) { $leftBright++ }
        if ($pr.R -gt 30 -or $pr.G -gt 30 -or $pr.B -gt 30) { $rightBright++ }
    }
    Write-Host "Edge bright pixels: Top=$topBright, Bot=$botBright, Left=$leftBright, Right=$rightBright"
    $img.Dispose()
}

Inspect-Bounds $p1 "Current assets/icons/gamma_stimulation.png"
Inspect-Bounds $p2 "Zip extracted 29_gamma_stimulation.png"
Inspect-Bounds $pOther "assets/icons/alpha_relaxation.png"
