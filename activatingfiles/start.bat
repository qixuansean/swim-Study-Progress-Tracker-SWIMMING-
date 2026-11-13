@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================
echo   游泳教学管理平台 - 启动开发服务器
echo ========================================
echo.
echo 正在启动... 浏览器将自动打开 http://localhost:3000
echo 按 Ctrl+C 可停止服务器
echo.
start "" http://localhost:3000
call npm run dev
pause