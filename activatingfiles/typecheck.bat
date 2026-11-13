@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在类型检查...
call .\node_modules\.bin\tsc --noEmit
if errorlevel 1 (
  echo.
  echo 有类型错误，见上方输出。
) else (
  echo.
  echo 类型检查通过。
)
pause