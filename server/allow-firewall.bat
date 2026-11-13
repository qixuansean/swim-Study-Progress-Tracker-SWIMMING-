@echo off
chcp 65001 >nul
title SwimCoach - 开放防火墙端口
net session >nul 2>&1
if errorlevel 1 (
  echo 需要管理员权限，正在请求提升...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
echo 正在为 TCP 3000 端口添加入站放行规则...
netsh advfirewall firewall delete rule name="SwimCoach Server 3000" >nul 2>&1
netsh advfirewall firewall add rule name="SwimCoach Server 3000" dir=in action=allow protocol=TCP localport=3000
echo.
echo 完成。手机现在应该可以访问电脑的 3000 端口。
pause
