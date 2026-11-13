@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================
echo   游泳教学管理平台 - 首次初始化
echo ========================================
echo.

echo [1/4] 安装依赖...
call npm install
if errorlevel 1 goto error

echo.
echo [2/4] 生成 Prisma Client...
call npm run db:local:generate
if errorlevel 1 goto error

echo.
echo [3/4] 同步数据库结构...
call npm run db:local:push
if errorlevel 1 goto error

echo.
echo [4/4] 写入种子数据（10 个等级 + 管理员）...
call npm run db:local:seed
if errorlevel 1 goto error

echo.
echo ========================================
echo   初始化完成！现在可以运行 start.bat
echo ========================================
pause
exit /b 0

:error
echo.
echo ========================================
echo   出错了，请检查上面的错误信息
echo ========================================
pause
exit /b 1