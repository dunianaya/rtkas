@echo off
title SIM RT/RW - Deploy cPanel dan Database Sync
color 0B
echo ======================================================
echo    SIM RT/RW - DEPLOY CPANEL DAN SINKRONISASI DATABASE
echo ======================================================
echo.

cd /D "%~dp0..\..\backend"

echo [1/3] Memeriksa sintaks kode backend...
node -c src/app.js
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Ditemukan kesalahan sintaks kode backend. Deploy dibatalkan.
    pause
    exit /b %ERRORLEVEL%
)
echo [OK] Sintaks kode backend aman.
echo.

echo [2/3] Memulai Build Frontend React dan Upload FTP ke cPanel...
node scripts/deploy.js --build

echo.
echo ======================================================
echo    PROSES DEPLOY SELESAI!
echo    Struktur tabel dan kolom baru otomatis disinkronkan
echo    oleh Sequelize (sync alter) saat app aktif di cPanel.
echo ======================================================
pause
