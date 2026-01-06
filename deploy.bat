@echo off
REM ============================================================
REM FocusFlow - One-Click Deployment Script
REM ============================================================
REM Just double-click this file to start FocusFlow!
REM ============================================================

cd /d "%~dp0"
python automate.py
if errorlevel 1 (
    echo.
    echo Trying with py command...
    py automate.py
)
if errorlevel 1 (
    echo.
    echo Python not found. Please install Python 3.8+ from:
    echo https://www.python.org/downloads/
    echo.
    pause
)
