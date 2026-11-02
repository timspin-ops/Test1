$src = "c:\Users\timsp\OneDrive\Desktop\Tinie\scratch\gamma_zip_card.png"
$dest1 = "c:\Users\timsp\OneDrive\Desktop\Tinie\assets\icons\gamma_stimulation.png"
$dest2 = "c:\Users\timsp\OneDrive\Desktop\Tinie\www\assets\icons\gamma_stimulation.png"
$dest3 = "c:\Users\timsp\OneDrive\Desktop\Tinie\ios\App\App\public\assets\icons\gamma_stimulation.png"

Copy-Item -Path $src -Destination $dest1 -Force
Copy-Item -Path $src -Destination $dest2 -Force
Copy-Item -Path $src -Destination $dest3 -Force

Write-Host "Updated gamma_stimulation.png across all 3 directories!"
