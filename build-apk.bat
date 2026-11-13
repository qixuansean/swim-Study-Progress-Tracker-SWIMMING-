@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在构建前端并同步到安卓...
call npm run build:android
if errorlevel 1 goto error
echo 正在打包 APK...
cd android
call gradlew.bat assembleDebug
if errorlevel 1 goto error
echo.
echo ========================================
echo 打包成功！APK 位于：android\app\build\outputs\apk\debug\app-debug.apk
echo 请将此文件传输到手机安装。
pause
exit /b 0
:error
echo 打包失败，请检查上方报错。
pause
exit /b 1