@echo off
REM NetSupport School - Complete Startup Script

echo.
echo ========================================
echo   NetSupport School Management System
echo ========================================
echo.

REM Check if node is installed
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo [INFO] Starting Backend Server...
start "NetSupport Server" cmd /k "cd server && npm start"

timeout /t 3 /nobreak

echo [INFO] Starting Student App...
start "Student App" cmd /k "cd student && npm run dev"

timeout /t 2 /nobreak

echo [INFO] Starting Tutor App...
start "Tutor App" cmd /k "cd tutor && npm run dev"

timeout /t 2 /nobreak

echo [INFO] Starting Designer App...
start "Designer App" cmd /k "cd designer && npm run dev"

echo.
echo ========================================
echo All services are starting!
echo ========================================
echo.
echo 🚀 Server:   http://localhost:5000
echo 👨‍🎓 Student:  http://localhost:5173
echo 👨‍🏫 Tutor:    http://localhost:5174
echo 📝 Designer: http://localhost:5175
echo.
echo ✓ Open these URLs in your browser
echo ✓ Check terminals for any errors
echo.
