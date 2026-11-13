@echo off
chcp 65001 >nul
title SwimCoach - 取消开机自启
echo ============================================
echo   游泳教学管理平台 - 取消开机自启并停止服务
echo ============================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0uninstall-autostart.ps1"
echo.
pause
