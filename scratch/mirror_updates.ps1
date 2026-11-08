$files = @("index.html", "style.css", "js\gamma-40.js", "js\app.js", "js\audio-engine.js")

foreach ($f in $files) {
    Copy-Item -Path $f -Destination ("www\" + $f) -Force
    Copy-Item -Path $f -Destination ("ios\App\App\public\" + $f) -Force
}

Write-Host "Mirrored index.html, style.css, js/gamma-40.js, js/app.js, and js/audio-engine.js successfully!"
