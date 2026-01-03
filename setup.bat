@echo off
echo ========================================
echo   HRMS Authentication System Setup
echo   Odoo India
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version

REM Check if MongoDB is installed
mongod --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] MongoDB is not found or not in PATH!
    echo Please make sure MongoDB is installed and running.
    echo Download from: https://www.mongodb.com/try/download/community
    echo.
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo.
    echo [STEP 1] Installing npm dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies!
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed successfully!
) else (
    echo [OK] Dependencies already installed.
)

REM Check if .env exists
if not exist ".env" (
    echo.
    echo [STEP 2] Creating .env file from template...
    copy .env.example .env
    echo [WARNING] Please edit .env file and configure your email settings!
    echo.
) else (
    echo [OK] .env file already exists.
)

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Edit .env file and configure:
echo    - MongoDB URI (if not using default)
echo    - Email credentials (Gmail app password)
echo.
echo 2. Make sure MongoDB is running
echo.
echo 3. Start the application:
echo    - Development: npm run dev
echo    - Production: npm start
echo.
echo 4. Access the app: http://localhost:5000
echo.
echo ========================================
pause
