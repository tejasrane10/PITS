@echo off
REM PITS Backend-Frontend Integration Setup Script for Windows

echo ==========================================
echo PITS Application Setup and Run
echo ==========================================
echo.

REM Check if running as admin (optional, for future features)
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo Note: Run as Administrator for full functionality
    echo.
)

echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    exit /b 1
)

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    exit /b 1
)

echo.
echo What would you like to do?
echo 1. Setup (install dependencies)
echo 2. Run Backend (Django on port 8000)
echo 3. Run Frontend (React on port 5173)
echo 4. Run Both (Backend and Frontend)
echo 5. Database Migration
echo 6. Exit
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" goto setup
if "%choice%"=="2" goto backend
if "%choice%"=="3" goto frontend
if "%choice%"=="4" goto both
if "%choice%"=="5" goto migrate
if "%choice%"=="6" exit /b 0

echo Invalid choice. Please try again.
goto end

:setup
echo.
echo Installing Backend Dependencies...
cd Backend
pip install -r requirements.txt
if errorlevel 1 (
    echo Error installing backend dependencies
    cd ..
    goto end
)
cd ..

echo.
echo Installing Frontend Dependencies...
npm install
if errorlevel 1 (
    echo Error installing frontend dependencies
    goto end
)

echo.
echo Setup complete! You can now run the application.
goto end

:backend
echo.
echo Starting Backend Server on port 8000...
echo Press Ctrl+C to stop
cd Backend\pits_backend
python manage.py runserver
cd ..\..
goto end

:frontend
echo.
echo Starting Frontend Server on port 5173...
echo Press Ctrl+C to stop
npm run dev
goto end

:both
echo.
echo Starting both servers...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Open 2 terminal windows to run:
echo Terminal 1: python Backend/pits_backend/manage.py runserver
echo Terminal 2: npm run dev
echo.
pause
goto end

:migrate
echo.
echo Running Database Migrations...
cd Backend\pits_backend
python manage.py makemigrations
python manage.py migrate
cd ..\..
echo Migrations complete!
goto end

:end
pause
