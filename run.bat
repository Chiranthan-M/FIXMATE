@echo off
setlocal
title FixMate - Universal Device Repair Intelligence

:: Check if fixmate directory exists
if exist "%~dp0fixmate\run.bat" (
    call "%~dp0fixmate\run.bat" %*
) else if exist "%~dp0server.js" (
    call "%~dp0run.bat" %*
) else (
    echo [ERROR] FixMate project directory not found.
    pause
    exit /b 1
)
