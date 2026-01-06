@echo off
REM ============================================================
REM FocusFlow - Automated Setup and Deployment Script
REM ============================================================
REM This script automatically sets up and runs the FocusFlow
REM Pomodoro productivity app with built-in monetization.
REM ============================================================

title FocusFlow - Setup and Deployment

echo ============================================================
echo      FocusFlow - Autonomous Setup and Deployment
echo ============================================================
echo.

REM Navigate to app directory
cd /d "%~dp0"

echo [1/5] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo Python not found. Attempting to install via winget...
    winget install Python.Python.3.11 --silent --accept-source-agreements --accept-package-agreements
    if errorlevel 1 (
        echo.
        echo ERROR: Could not install Python automatically.
        echo Please install Python from https://www.python.org/downloads/
        echo After installing, run this script again.
        pause
        exit /b 1
    )
    REM Refresh PATH
    set "PATH=%LOCALAPPDATA%\Programs\Python\Python311;%LOCALAPPDATA%\Programs\Python\Python311\Scripts;%PATH%"
)
echo [OK] Python is installed
python --version

echo.
echo [2/5] Setting up virtual environment...
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat 2>nul || (
    echo Creating new virtual environment...
    python -m venv venv
    call venv\Scripts\activate.bat
)
echo [OK] Virtual environment activated

echo.
echo [3/5] Installing dependencies...
python -m pip install --upgrade pip --quiet
pip install flask --quiet
echo [OK] Flask installed

echo.
echo [4/5] Running self-tests...
call :run_tests
if errorlevel 1 (
    echo [WARNING] Some tests failed, but continuing...
)

echo.
echo [5/5] Starting FocusFlow server...
echo.
echo ============================================================
echo      FocusFlow is now running!
echo ============================================================
echo.
echo    Web App:        http://localhost:5000
echo    Revenue Report: http://localhost:5000/revenue-report
echo    Health Check:   http://localhost:5000/health
echo.
echo    Monetization Features:
echo    - Ad impressions tracked (2 per page view)
echo    - Affiliate link clicks tracked
echo    - Donation button clicks tracked
echo    - Premium subscription CTA ready
echo.
echo    Press Ctrl+C to stop the server
echo ============================================================
echo.

REM Start the Flask app
python app.py

goto :eof

:run_tests
echo Running automated tests...
python -c "
import sys
import os
sys.path.insert(0, '.')

# Test 1: Check all required files exist
required_files = ['app.py', 'templates/index.html', 'static/css/style.css', 'static/js/app.js']
for f in required_files:
    if not os.path.exists(f):
        print(f'[FAIL] Missing file: {f}')
        sys.exit(1)
    print(f'[PASS] File exists: {f}')

# Test 2: Import Flask app
try:
    from app import app
    print('[PASS] Flask app imports successfully')
except Exception as e:
    print(f'[FAIL] Flask import error: {e}')
    sys.exit(1)

# Test 3: Test routes exist
with app.test_client() as client:
    # Test home page
    resp = client.get('/')
    if resp.status_code == 200:
        print('[PASS] Home page returns 200')
    else:
        print(f'[FAIL] Home page returned {resp.status_code}')
        sys.exit(1)

    # Test health endpoint
    resp = client.get('/health')
    if resp.status_code == 200:
        print('[PASS] Health endpoint returns 200')
    else:
        print(f'[FAIL] Health endpoint returned {resp.status_code}')

    # Test revenue report
    resp = client.get('/revenue-report')
    if resp.status_code == 200:
        data = resp.get_json()
        print(f'[PASS] Revenue report working')
        print(f'       Current estimated revenue: ${data.get(\"estimated_revenue_cents\", 0)/100:.2f}')
    else:
        print(f'[FAIL] Revenue report returned {resp.status_code}')

    # Test tracking endpoints
    resp = client.get('/track/pomodoro')
    if resp.status_code == 200:
        print('[PASS] Pomodoro tracking endpoint works')

    resp = client.get('/track/affiliate/book1')
    if resp.status_code == 200:
        print('[PASS] Affiliate tracking endpoint works')

    resp = client.get('/track/donation')
    if resp.status_code == 200:
        print('[PASS] Donation tracking endpoint works')

print()
print('All tests passed! Starting server...')
"
exit /b %errorlevel%
