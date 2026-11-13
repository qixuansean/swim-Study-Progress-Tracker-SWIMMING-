$ErrorActionPreference = 'SilentlyContinue'

$listeners = Get-NetTCPConnection -LocalPort 3000 -State Listen
if (-not $listeners) {
  Write-Host "[INFO] No server is listening on port 3000."
  exit 0
}

foreach ($item in $listeners) {
  Stop-Process -Id $item.OwningProcess -Force
  Write-Host "[OK] Stopped process $($item.OwningProcess)."
}
