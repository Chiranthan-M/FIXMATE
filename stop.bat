@echo off
setlocal
if exist "%~dp0fixmate\stop.bat" (
    call "%~dp0fixmate\stop.bat" %*
) else (
    echo Stopping processes on ports 3000 and 8000...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do taskkill /F /PID %%a >nul 2>&1
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do taskkill /F /PID %%a >nul 2>&1
    echo [OK] Stopped.
)
