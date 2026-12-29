@echo off
setlocal enabledelayedexpansion
title FixMate - Developer Mode (Vite Hot-Reload)

echo ================================================================
echo   FIXMATE - DEVELOPER MODE (VITE HMR + DJANGO BACKEND)
echo ================================================================
echo.

:: Detect Python
set "PYTHON_CMD="
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set "PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
) else if exist "C:\Users\yashw\AppData\Local\Programs\Python\Python312\python.exe" (
    set "PYTHON_CMD=C:\Users\yashw\AppData\Local\Programs\Python\Python312\python.exe"
) else if exist "%ProgramFiles%\Python312\python.exe" (
    set "PYTHON_CMD=%ProgramFiles%\Python312\python.exe"
) else (
    where python >nul 2>&1
    if !errorlevel! equ 0 set "PYTHON_CMD=python"
)

if "!PYTHON_CMD!"=="" (
    echo [ERROR] Python not found.
    pause
    exit /b 1
)

:: 1. Launch Django Backend
echo [1/2] Starting Django API Backend on port 8000...
start "FixMate Django API (Port 8000)" cmd /k "title FixMate Django API && "!PYTHON_CMD!" backend\manage.py runserver 127.0.0.1:8000"

:: 2. Launch Browser
powershell -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:5173'" >nul 2>&1

:: 3. Launch Vite Dev Server in foreground
echo [2/2] Starting Vite Frontend Dev Server with Hot-Module Reloading...
cd frontend
call npm run dev
