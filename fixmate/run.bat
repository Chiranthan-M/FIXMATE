@echo off
setlocal enabledelayedexpansion
title FixMate - Universal Device Repair Intelligence

echo ================================================================
echo   FIXMATE - UNIVERSAL DEVICE REPAIR INTELLIGENCE PLATFORM
echo   Full-Stack: React + Three.js + Django REST + Gemini AI
echo ================================================================
echo.

:: Ensure current working directory is the fixmate folder
if exist "%~dp0server.js" (
    cd /d "%~dp0"
) else if exist "%~dp0fixmate\server.js" (
    cd /d "%~dp0fixmate"
)

:: 1. Configure Gemini AI & Django Environment Variables
set GOOGLE_API_KEY=%GOOGLE_API_KEY%
set "GEMINI_MODEL=gemini-3.8-flash"
set "GEMINI_COMPLEX_MODEL=gemini-3.1-pro-preview"
set "DJANGO_SECRET_KEY=fixmate-insecure-teardown-lab-secret-key-prod-2026"
set "DJANGO_DEBUG=True"
set "ALLOWED_HOSTS=*"

echo [CONFIG] Gemini AI Model:      !GEMINI_MODEL!
echo [CONFIG] Gemini Complex Model: !GEMINI_COMPLEX_MODEL!
echo [CONFIG] Gemini API Key:       Configured (Protected)

:: 2. Detect Python Executable
set "PYTHON_CMD="

where python >nul 2>&1
if !errorlevel! equ 0 (
    set "PYTHON_CMD=python"
) else if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" (
    set "PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
) else if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set "PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
) else if exist "%ProgramFiles%\Python313\python.exe" (
    set "PYTHON_CMD=%ProgramFiles%\Python313\python.exe"
) else if exist "%ProgramFiles%\Python312\python.exe" (
    set "PYTHON_CMD=%ProgramFiles%\Python312\python.exe"
) else (
    where py >nul 2>&1
    if !errorlevel! equ 0 (
        set "PYTHON_CMD=py"
    )
)

if "!PYTHON_CMD!"=="" (
    echo [ERROR] Python was not found in PATH or standard installation folders.
    echo Please install Python 3.11+ and add it to PATH.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('"!PYTHON_CMD!" --version 2^>^&1') do set "PY_VER=%%v"
echo [OK] Using Python: !PY_VER! (!PYTHON_CMD!)

:: 3. Detect Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in PATH.
    echo Please install Node.js v20+ to run the FixMate web server.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set "NODE_VER=%%v"
echo [OK] Using Node.js: !NODE_VER!

:: 4. Clear any existing processes on ports 3000 and 8000
echo.
echo [NETWORK] Checking port availability on ports 3000 and 8000...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr :8000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)

:: 5. Verify Frontend Production Build
if not exist "frontend\dist\index.html" (
    echo.
    echo [BUILD] Frontend production bundle not found in frontend\dist\
    echo Compiling React + TypeScript + Three.js application...
    cd frontend
    call npm run build
    cd ..
    if not exist "frontend\dist\index.html" (
        echo [ERROR] Frontend build failed. Review build output above.
        pause
        exit /b 1
    )
    echo [OK] Frontend build complete.
) else (
    echo [OK] Production frontend bundle ready in frontend\dist\
)

:: 6. Run Database Migrations
echo.
echo [DATABASE] Checking Django database and migrations...
"!PYTHON_CMD!" backend\manage.py migrate --noinput >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] Migration verification returned code %errorlevel%. Continuing...
) else (
    echo [OK] Database schema verified.
)

:: 7. Launch Django REST API Server (Port 8000) in Separate Terminal
echo.
echo [1/2] Launching Django REST Framework API on port 8000...
start "FixMate Django API (Port 8000)" cmd /k "title FixMate Django API (Port 8000) && cd /d "%CD%" && set "GEMINI_API_KEY=%GEMINI_API_KEY%" && set "GEMINI_MODEL=%GEMINI_MODEL%" && set "GEMINI_COMPLEX_MODEL=%GEMINI_COMPLEX_MODEL%" && "!PYTHON_CMD!" backend\manage.py runserver 127.0.0.1:8000 --noreload"

:: 8. Launch Frontend Production Server on port 3000
echo [2/2] Launching Frontend Production Server and Reverse Proxy on port 3000...
echo.
echo ================================================================
echo   FixMate Web Application: http://localhost:3000
echo   Django API Backend:      http://127.0.0.1:8000/api/
echo   AI Multimodal Diagnosis: http://localhost:3000/api/diagnosis/
echo   Visual QA Contact Sheet: http://localhost:3000/qa-stills/contact-sheet.html
echo ================================================================
echo.
echo Launching default web browser to http://localhost:3000 in 2 seconds...

powershell -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3000'" >nul 2>&1

:: 9. Start Node.js Production Server & Reverse Proxy in foreground
node server.js
