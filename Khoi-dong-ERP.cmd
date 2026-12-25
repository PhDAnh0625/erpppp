@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
node scripts\start-local.js
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "http://localhost:3000/"
