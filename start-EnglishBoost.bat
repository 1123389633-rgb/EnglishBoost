@echo off
setlocal

if /i not "%~1"=="minimized" (
    start "" /min "%~f0" minimized
    exit /b
)

cd /d "%~dp0"

if not exist "node_modules" (
    echo node_modules not found. Running npm install...
    call npm.cmd install
    if errorlevel 1 (
        echo.
        echo npm install failed. Press any key to exit.
        pause >nul
        exit /b 1
    )
)

start "EnglishBoost Vite" /min cmd /c "npm.cmd run dev"

timeout /t 3 /nobreak >nul
start "" "http://localhost:5173/"

endlocal
