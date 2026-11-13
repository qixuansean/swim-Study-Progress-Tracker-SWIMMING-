@echo off
chcp 65001 >nul
title SwimCoach - 停止服务
echo 正在停止占用 3000 端口的服务...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-server.ps1"
echo.
pause
