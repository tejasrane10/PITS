# PITS Backend-Frontend Integration Setup Script for Windows PowerShell

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "PITS Application Setup and Run" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check Python
Write-Host "Checking Python installation..." -ForegroundColor Yellow
$pythonCheck = python --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Python is not installed or not in PATH" -ForegroundColor Red
    exit 1
}
Write-Host "Python found: $pythonCheck" -ForegroundColor Green

# Check Node.js
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
$nodeCheck = node --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Node.js is not installed or not in PATH" -ForegroundColor Red
    exit 1
}
Write-Host "Node.js found: $nodeCheck" -ForegroundColor Green

Write-Host ""
Write-Host "What would you like to do?" -ForegroundColor Cyan
Write-Host "1. Setup (install dependencies)" -ForegroundColor White
Write-Host "2. Run Backend (Django on port 8000)" -ForegroundColor White
Write-Host "3. Run Frontend (React on port 5173)" -ForegroundColor White
Write-Host "4. Database Migration" -ForegroundColor White
Write-Host "5. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-5)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "Installing Backend Dependencies..." -ForegroundColor Yellow
        Push-Location Backend
        pip install -r requirements.txt
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Error installing backend dependencies" -ForegroundColor Red
            Pop-Location
            exit 1
        }
        Pop-Location

        Write-Host ""
        Write-Host "Installing Frontend Dependencies..." -ForegroundColor Yellow
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Error installing frontend dependencies" -ForegroundColor Red
            exit 1
        }

        Write-Host ""
        Write-Host "Setup complete! You can now run the application." -ForegroundColor Green
    }
    
    "2" {
        Write-Host ""
        Write-Host "Starting Backend Server on port 8000..." -ForegroundColor Yellow
        Write-Host "API will be available at: http://localhost:8000/api/" -ForegroundColor Cyan
        Write-Host "Django Admin at: http://localhost:8000/admin/" -ForegroundColor Cyan
        Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
        Write-Host ""
        
        Push-Location Backend/pits_backend
        python manage.py runserver
        Pop-Location
    }
    
    "3" {
        Write-Host ""
        Write-Host "Starting Frontend Server on port 5173..." -ForegroundColor Yellow
        Write-Host "Application will be available at: http://localhost:5173" -ForegroundColor Cyan
        Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
        Write-Host ""
        
        npm run dev
    }
    
    "4" {
        Write-Host ""
        Write-Host "Running Database Migrations..." -ForegroundColor Yellow
        
        Push-Location Backend/pits_backend
        python manage.py makemigrations
        python manage.py migrate
        Pop-Location
        
        Write-Host ""
        Write-Host "Migrations complete!" -ForegroundColor Green
    }
    
    "5" {
        Write-Host "Exiting..." -ForegroundColor Yellow
        exit 0
    }
    
    default {
        Write-Host "Invalid choice. Please run the script again." -ForegroundColor Red
    }
}

Write-Host ""
Read-Host "Press Enter to continue"
