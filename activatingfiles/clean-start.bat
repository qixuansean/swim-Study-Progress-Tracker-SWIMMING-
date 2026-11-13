@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 清理 .next 缓存并重启...
taskkill /F /IM node.exe >nul 2>&1
if exist .next rmdir /S /Q .next
call npm run dev
pause