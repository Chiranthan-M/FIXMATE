@echo off
title FixMate - Stop Services
echo ================================================================
echo   STOPPING FIXMATE SERVICES (PORTS 3000 & 8000)
echo ================================================================
echo.

echo Terminating processes on Port 3000 (Node Server)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo Killing PID %%a...
    taskkill /F /PID %%a >nul 2>&1
)

echo Terminating processes on Port 8000 (Django Backend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do (
    echo Killing PID %%a...
    taskkill /F /PID %%a >nul 2>&1
)

echo.
echo [OK] All FixMate server processes have been stopped.
timeout /t 3 >nul
