@echo off
chcp 65001 >nul
title SwimCoach - 安装开机自启
echo ============================================
echo   游泳教学管理平台 - 安装开机后台自启
echo ============================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-autostart.ps1"
echo.
pause
