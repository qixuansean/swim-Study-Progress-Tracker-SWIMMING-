$ErrorActionPreference = 'SilentlyContinue'

$startup = [Environment]::GetFolderPath('Startup')
$shortcutPath = Join-Path $startup 'SwimCoachServer.lnk'

if (Test-Path $shortcutPath) {
  Remove-Item $shortcutPath -Force
  Write-Host "[OK] Autostart removed." -ForegroundColor Green
} else {
  Write-Host "[INFO] Autostart shortcut was not installed."
}

Write-Host "Stopping server on port 3000 (if running)..."
$listeners = Get-NetTCPConnection -LocalPort 3000 -State Listen
if ($listeners) {
  foreach ($item in $listeners) {
    Stop-Process -Id $item.OwningProcess -Force
    Write-Host "[OK] Stopped process $($item.OwningProcess)."
  }
} else {
  Write-Host "[INFO] No server is listening on port 3000."
}
