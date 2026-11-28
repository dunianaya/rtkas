@echo off
title RT KAS - Local Development Server
color 0A
echo ========================================================
echo         RT KAS - LOCAL DEV SERVER
echo ========================================================
echo.
echo [1/2] Menjalankan Backend API Server (Port 5000)...
start "rtkas Backend (Port 5000)" cmd /k "cd /d %~dp0..\..\backend && npm start"

echo [2/2] Menjalankan Frontend Vite Dev Server (Port 5173)...
start "rtkas Frontend" cmd /k "cd /d %~dp0..\..\frontend && npm run dev"

echo.
echo ========================================================
echo Server telah berjalan!
echo Backend API : http://localhost:5000
echo Frontend Web: http://localhost:5173
echo ========================================================
