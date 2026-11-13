$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$vbs = Join-Path $scriptDir 'start-server-silent.vbs'
$root = (Resolve-Path (Join-Path $scriptDir '..')).Path

if (-not (Test-Path $vbs)) {
  Write-Host "[ERROR] start-server-silent.vbs not found: $vbs" -ForegroundColor Red
  exit 1
}

$startup = [Environment]::GetFolderPath('Startup')
$shortcutPath = Join-Path $startup 'SwimCoachServer.lnk'

$ws = New-Object -ComObject WScript.Shell
$lnk = $ws.CreateShortcut($shortcutPath)
$lnk.TargetPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
$lnk.Arguments = '"' + $vbs + '"'
$lnk.WorkingDirectory = $root
$lnk.Description = 'SwimCoach local server (silent autostart)'
$lnk.Save()

Write-Host "[OK] Autostart installed." -ForegroundColor Green
Write-Host "     Shortcut: $shortcutPath"
Write-Host "     Server  : $vbs"
Write-Host ""
Write-Host "Starting the server now..."
Start-Process -FilePath (Join-Path $env:SystemRoot 'System32\wscript.exe') -ArgumentList ('"' + $vbs + '"') -WorkingDirectory $root
Write-Host "[OK] Server started in background."
