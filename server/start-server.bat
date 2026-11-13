@echo off
chcp 65001 >nul
setlocal EnableExtensions
set "SILENT=0"
if /i "%~1"=="silent" set "SILENT=1"
cd /d "%~dp0.."

title SwimCoach Server
set "ROOT=%CD%"
set "LOG_DIR=%ROOT%\logs"
if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"
set "LOG_FILE=%LOG_DIR%\server.log"

echo ============================================
echo   游泳教学管理平台 - 本地服务
echo   项目目录: %ROOT%
echo ============================================
echo.

if not exist "%ROOT%\node_modules" (
  echo [错误] 未找到 node_modules，请先在本目录运行 npm install。
  echo [%date% %time%] node_modules missing>> "%LOG_FILE%"
  if "%SILENT%"=="0" pause
  exit /b 1
)

if not exist "%ROOT%\.next\BUILD_ID" (
  echo [提示] 首次运行，正在构建生产版本，可能需要几分钟...
  call npm run build>> "%LOG_FILE%" 2>&1
  if errorlevel 1 (
    echo [错误] 构建失败，详情请查看 %LOG_FILE%
    if "%SILENT%"=="0" pause
    exit /b 1
  )
)

echo [提示] 电脑本机访问: http://localhost:3000
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo [提示] 手机访问地址: http://%%b:3000
)
echo.
echo [提示] 保持本窗口开启；关闭窗口即停止服务。
echo [提示] 日志文件: %LOG_FILE%
echo.

echo [%date% %time%] server starting>> "%LOG_FILE%"
call npm run start -- -H 0.0.0.0 -p 3000
echo [%date% %time%] server stopped (exit %errorlevel%)>> "%LOG_FILE%"
if "%SILENT%"=="0" pause
