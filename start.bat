@echo off
title VibeCheck AI
color 0A
cls

echo.
echo  ==============================================
echo   VibeCheck AI  ^|  AI Mood-Based Wellness App
echo  ==============================================
echo.

:: Check Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js is not installed or not in PATH.
    echo  Download it from https://nodejs.org and try again.
    echo.
    pause
    exit /b 1
)

:: Install dependencies if missing
if not exist "node_modules\" (
    echo  [SETUP] node_modules not found. Installing dependencies...
    echo  This only happens once, please wait.
    echo.
    call npm install
    if %errorlevel% neq 0 (
        color 0C
        echo.
        echo  [ERROR] npm install failed. Check your internet connection.
        pause
        exit /b 1
    )
    echo.
)

:: Download AI models if missing
if not exist "public\models\tiny_face_detector_model-shard1" (
    echo  [SETUP] AI models not found. Downloading...
    powershell -ExecutionPolicy Bypass -File "setup-models.ps1"
    echo.
)

echo  [OK] Starting server at http://localhost:3000
echo  [OK] Browser will open automatically in a few seconds.
echo.
echo  -----------------------------------------------
echo   Close this window at any time to stop the app.
echo  -----------------------------------------------
echo.

:: Open browser silently after 5 seconds (no flash window)
start "" /min powershell -WindowStyle Hidden -Command "Start-Sleep 5; Start-Process 'http://localhost:3000'"

:: Start the dev server — blocks here, so closing this window kills it
call npm run dev

:: Only reached if server crashes or user hits Ctrl+C inside the window
echo.
echo  [STOPPED] Server has shut down.
pause
