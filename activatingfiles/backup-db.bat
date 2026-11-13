@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist backups mkdir backups
set STAMP=%date:~0,4%%date:~5,2%%date:~8,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set STAMP=%STAMP: =0%
copy "prisma\sqlite\dev.db" "backups\dev_%STAMP%.db" >nul
echo 已备份到 backups\dev_%STAMP%.db
pause