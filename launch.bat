@echo off
setlocal
title VisualIQ Power BI Launcher

echo ============================================================
echo           VisualIQ Power BI Desktop - Launcher
echo ============================================================

set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"

:: Check if backend is running on 8000
netstat -ano | findstr /R ":8000 .*LISTENING" >nul
if %errorlevel% neq 0 (
    echo [1/3] Starting backend server on port 8000...
    cd /d "%PROJECT_DIR%\backend"
    start /b "" ".\venv\Scripts\python.exe" -m uvicorn app.main:app --port 8000 --host 127.0.0.1
    timeout /t 3 /nobreak >nul
) else (
    echo [1/3] Backend is already running on port 8000.
)

:: Check if frontend is running on 3001
netstat -ano | findstr /R ":3001 .*LISTENING" >nul
if %errorlevel% neq 0 (
    echo [2/3] Starting frontend server on port 3001...
    cd /d "%PROJECT_DIR%\frontend"
    start /b "" cmd /c "npx next start -p 3001"
    timeout /t 4 /nobreak >nul
) else (
    echo [2/3] Frontend is already running on port 3001.
)

echo [3/3] Opening VisualIQ Power BI in your browser...
start http://localhost:3001

echo.
echo VisualIQ Power BI is open at: http://localhost:3001
timeout /t 2 >nul
