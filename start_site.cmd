@echo off
cd /d "%~dp0"
echo ===================================================
echo   MathExplorer (KBTU x IMMM) - Local & Wi-Fi Server
echo   PC:    http://localhost:5173
echo   Wi-Fi: Check Network URL below for smartphones!
echo ===================================================
start "" "http://localhost:5173"
npm run dev -- --host 0.0.0.0 --port 5173
