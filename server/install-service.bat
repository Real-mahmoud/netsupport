@echo off
REM NetSupport School Service Installation Script
REM This script installs the server as a Windows service for auto-start

echo ====================================
echo NetSupport School Service Installer
echo ====================================
echo.

REM Check for admin privileges
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] This script requires administrator privileges
    echo Please run as Administrator
    pause
    exit /b 1
)

REM Check if nssm is installed
where nssm >nul 2>nul
if errorlevel 1 (
    echo [INFO] Installing NSSM (Non-Sucking Service Manager)...
    if not exist "nssm" mkdir nssm
    REM Download NSSM from https://nssm.cc/download
    echo Please download NSSM from https://nssm.cc/download
    echo Extract it to the 'nssm' folder in the server directory
    echo Then run this script again
    pause
    exit /b 1
)

REM Install service
echo [INFO] Installing NetSupport School as Windows Service...

cd /d "%~dp0"
set "SERVICE_NAME=NetSupportSchoolServer"
set "NODE_PATH=%cd%"
set "NODE_SCRIPT=%cd%\index.js"

nssm install %SERVICE_NAME% "%PROGRAMFILES%\nodejs\node.exe" "%NODE_SCRIPT%"
nssm set %SERVICE_NAME% AppDirectory "%NODE_PATH%"
nssm set %SERVICE_NAME% AppStdout "%NODE_PATH%\logs\service.log"
nssm set %SERVICE_NAME% AppStderr "%NODE_PATH%\logs\service-error.log"

REM Create logs directory
if not exist "logs" mkdir logs

REM Set service to start automatically
nssm set %SERVICE_NAME% Start SERVICE_AUTO_START

echo.
echo [SUCCESS] Service installed successfully!
echo.
echo Service Name: %SERVICE_NAME%
echo Service Directory: %NODE_PATH%
echo.
echo To start the service:
echo   net start %SERVICE_NAME%
echo.
echo To stop the service:
echo   net stop %SERVICE_NAME%
echo.
echo To remove the service:
echo   nssm remove %SERVICE_NAME% confirm
echo.
pause
