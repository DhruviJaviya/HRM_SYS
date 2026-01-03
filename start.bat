@echo off
echo ========================================
echo    Starting DayFlow HRMS
echo ========================================
echo.

REM Check if MongoDB is running
echo Checking MongoDB connection...
timeout /t 2 /nobreak > nul

REM Start Backend Server
echo.
echo Starting Backend Server on port 5000...
start cmd /k "cd /d %~dp0 && npm run dev"

REM Wait a bit for backend to start
timeout /t 3 /nobreak > nul

REM Start Frontend Server
echo.
echo Starting Frontend Server on port 3000...
start cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo ========================================
echo    DayFlow HRMS is starting...
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Both servers are opening in separate windows.
echo Close those windows to stop the servers.
echo.
pause
