@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================
echo   重建本地数据库
echo ========================================
echo.
echo 警告：这会清空本地 SQLite 数据库的所有数据！
echo 按任意键继续，或关闭窗口取消...
pause >nul

echo.
echo [1/3] 停止可能占用的 node 进程...
taskkill /F /IM node.exe >nul 2>&1

echo [2/3] 同步数据库结构...
call npm run db:local:push
if errorlevel 1 goto error

echo [3/3] 写入种子数据...
call npm run db:local:seed
if errorlevel 1 goto error

echo.
echo 完成。运行 start.bat 启动。
pause
exit /b 0

:error
echo 出错了。
pause
exit /b 1