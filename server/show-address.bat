@echo off
chcp 65001 >nul
title SwimCoach - 查看访问地址
echo ============================================
echo   游泳教学管理平台 - 访问地址
echo ============================================
echo.
echo [电脑本机] http://localhost:3000
echo.
echo [手机 / 局域网]
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo   http://%%b:3000
)
echo.
echo 提示：手机需与电脑连接同一个 Wi-Fi。
echo.
pause
