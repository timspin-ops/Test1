param(
    [switch]$MirrorMedia = $true
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$targets = @(
    (Join-Path $root 'www'),
    (Join-Path $root 'ios\App\App\public')
)
$coreFiles = @(
    'index.html',
    'style.css',
    'js\tracks-catalog.js',
    'js\audio-engine.js',
    'js\app.js'
)

foreach ($rel in $coreFiles) {
    $src = Join-Path $root $rel
    if (-not (Test-Path -LiteralPath $src)) {
        throw "Missing core file: $src"
    }
    $srcHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $src).Hash
    foreach ($t in $targets) {
        $dst = Join-Path $t $rel
        $dstDir = Split-Path -Parent $dst
        if (-not (Test-Path -LiteralPath $dstDir)) {
            New-Item -ItemType Directory -Path $dstDir -Force | Out-Null
        }
        Copy-Item -LiteralPath $src -Destination $dst -Force
        $dstHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash
        if ($dstHash -ne $srcHash) {
            throw "SHA256 mismatch after mirroring $rel to $dst"
        }
    }
    Write-Output "PARITY_OK: $rel ($srcHash)"
}

if ($MirrorMedia) {
    $mediaSrcDir = Join-Path $root 'js\media'
    $mediaFiles = Get-ChildItem -LiteralPath $mediaSrcDir -File
    $copiedMedia = 0
    foreach ($mf in $mediaFiles) {
        foreach ($t in $targets) {
            $dst = Join-Path $t (Join-Path 'js\media' $mf.Name)
            $dstDir = Split-Path -Parent $dst
            if (-not (Test-Path -LiteralPath $dstDir)) {
                New-Item -ItemType Directory -Path $dstDir -Force | Out-Null
            }
            $needsCopy = $true
            if (Test-Path -LiteralPath $dst) {
                $df = Get-Item -LiteralPath $dst
                if ($df.Length -eq $mf.Length) {
                    $needsCopy = $false
                }
            }
            if ($needsCopy) {
                Copy-Item -LiteralPath $mf.FullName -Destination $dst -Force
                $copiedMedia++
            }
        }
    }
    Write-Output "MEDIA_SYNC_OK: checked $($mediaFiles.Count) files, copied $copiedMedia updates"
}

foreach ($jsRel in @('js\tracks-catalog.js', 'js\audio-engine.js', 'js\app.js')) {
    node -c (Join-Path $root $jsRel)
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
Write-Output "SYNTAX_OK: all JS files valid"
