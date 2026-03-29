@echo off
cd /d "%~dp0"

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm not found. Install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo First run: installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed
        pause
        exit /b 1
    )
)

echo Starting dev server...
echo Open the URL shown in the terminal (usually http://localhost:5173)
echo Press Ctrl+C to stop
echo.

call npm run dev

pause
