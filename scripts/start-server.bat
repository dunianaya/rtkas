@echo off
title RTKAS (SIM RT/RW) - Setup, AutoStart ^& Start Server
color 0A
setlocal enabledelayedexpansion

for %%I in ("%~dp0..") do (
    set "ROOT_DIR=%%~fI"
    set "APP_NAME=%%~nxI"
)
set "BACKEND_DIR=%ROOT_DIR%\backend"
set "FRONTEND_DIR=%ROOT_DIR%\frontend"
set "SELF_BAT=%~f0"

:: ============================================================================
:: MODE BACKGROUND (--bg): Dipanggil otomatis oleh file .vbs saat Windows boot
:: ============================================================================
if /i "%~1"=="--bg" (
    cd /d "%BACKEND_DIR%"
    node "%BACKEND_DIR%\server.js" >> "%BACKEND_DIR%\server.log" 2>&1
    exit /b
)

:: ============================================================================
:: MODE INTERAKTIF (Klik 2x): Setup + Build + Seed + Pasang VBS + Start Server
:: ============================================================================
echo ========================================================
echo    RTKAS (SIM RT/RW) - 1-CLICK SETUP ^& AUTOSTART SERVER
echo ========================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js belum terinstall. Silakan install Node.js 18+ terlebih dahulu.
    pause
    exit /b 1
)

set "NEED_BUILD=1"

:: Tarik update terbaru dari GitHub jika git tersedia
where git >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    if exist "%ROOT_DIR%\.git" (
        echo [0/6] Menarik update terbaru dari GitHub ^(git pull^)...
        cd /d "%ROOT_DIR%"
        set "OLD_HEAD="
        set "NEW_HEAD="
        for /f "delims=" %%H in ('git rev-parse HEAD 2^>nul') do set "OLD_HEAD=%%H"
        git pull origin main
        for /f "delims=" %%H in ('git rev-parse HEAD 2^>nul') do set "NEW_HEAD=%%H"
        if defined OLD_HEAD if "!OLD_HEAD!"=="!NEW_HEAD!" (
            if exist "%BACKEND_DIR%\public\index.html" (
                set "NEED_BUILD=0"
                echo   -^> Tidak ada update kode, proses build frontend dilewati!
            )
        )
        echo.
    )
)

echo [1/6] Mengecek dependencies backend...
cd /d "%BACKEND_DIR%"
if not exist "node_modules" (
    echo   -^> node_modules belum ada, menginstall dependencies backend...
    call npm install --omit=dev
    if !ERRORLEVEL! NEQ 0 (
        echo [ERROR] Gagal install dependencies backend.
        pause
        exit /b 1
    )
) else (
    echo   -^> node_modules backend sudah ada, dilewati ^(tidak download ulang^).
)

echo.
if "!NEED_BUILD!"=="1" (
    echo [2/6] Mengecek dependencies frontend ^& build produksi...
    cd /d "%FRONTEND_DIR%"
    if not exist "node_modules" (
        echo   -^> node_modules belum ada, menginstall dependencies frontend...
        call npm install
        if !ERRORLEVEL! NEQ 0 (
            echo [ERROR] Gagal install dependencies frontend.
            pause
            exit /b 1
        )
    ) else (
        echo   -^> node_modules frontend sudah ada, dilewati ^(tidak download ulang^).
    )
    echo   -^> Melakukan build produksi frontend...
    call npm run build
    if !ERRORLEVEL! NEQ 0 (
        echo [ERROR] Gagal build frontend.
        pause
        exit /b 1
    )

    echo.
    echo [3/6] Menyalin hasil build frontend ke backend\public...
    if exist "%BACKEND_DIR%\public" rmdir /s /q "%BACKEND_DIR%\public"
    mkdir "%BACKEND_DIR%\public"
    xcopy /E /I /Y "%FRONTEND_DIR%\dist\*" "%BACKEND_DIR%\public\" >nul
) else (
    echo [2/6] ^& [3/6] Build frontend dilewati ^(sudah versi terbaru^).
)

echo.
echo [4/6] Menyiapkan konfigurasi environment (backend\.env)...
cd /d "%BACKEND_DIR%"
if not exist ".env" (
    copy /Y ".env.example" ".env" >nul
    echo   -^> File backend\.env dibuat dari .env.example.
) else (
    echo   -^> File backend\.env sudah ada, dilewati.
)

echo.
echo [5/6] Mengecek database awal (seed)...
findstr /B "DB_DIALECT=sqlite" ".env" >nul
if %ERRORLEVEL% EQU 0 (
    if not exist "%BACKEND_DIR%\data\rtkas.sqlite" (
        echo   -^> Mengisi data awal database SQLite...
        call npm run seed
    ) else (
        echo   -^> Database SQLite sudah ada, dilewati.
    )
) else (
    echo   -^> Mode MySQL terdeteksi. Jalankan "npm run seed" di folder backend jika database masih kosong.
)

echo.
echo [6/6] Memasang AutoStart VBS ke folder Startup Windows...
set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "VBS_FILE=%STARTUP_DIR%\Rtkas-AutoStart.vbs"

(
echo Set WshShell = CreateObject^("WScript.Shell"^)
echo WshShell.CurrentDirectory = "%ROOT_DIR%"
echo ' 0 = Hide window, False = Do not wait for script to finish
echo WshShell.Run "cmd.exe /c ""%SELF_BAT%"" --bg", 0, False
) > "%VBS_FILE%"

if %ERRORLEVEL% EQU 0 (
    echo   -^> VBS AutoStart terpasang di: %VBS_FILE%
) else (
    echo   -^> [WARNING] Gagal memasang VBS ke Startup.
)

:: Otomatis buat config ProxyPass Apache XAMPP (jika C:\xampp\apache\conf ada)
if exist "C:\xampp\apache\conf" (
    set "APP_PORT=5003"
    for /f "tokens=1,2 delims==" %%A in ('findstr /B "PORT=" "%BACKEND_DIR%\.env" 2^>nul') do set "APP_PORT=%%B"
    if not exist "C:\xampp\apache\conf\apps" mkdir "C:\xampp\apache\conf\apps"
    (
    echo # Auto-generated by %APP_NAME%\scripts\start-server.bat
    echo ProxyPass /%APP_NAME%/socket.io http://127.0.0.1:!APP_PORT!/socket.io upgrade=websocket
    echo ProxyPassReverse /%APP_NAME%/socket.io http://127.0.0.1:!APP_PORT!/socket.io
    echo ProxyPass /%APP_NAME% http://127.0.0.1:!APP_PORT!/%APP_NAME%
    echo ProxyPassReverse /%APP_NAME% http://127.0.0.1:!APP_PORT!/%APP_NAME%
    ) > "C:\xampp\apache\conf\apps\%APP_NAME%.conf"
    echo   -^> Config Proxy Apache dibuat: C:\xampp\apache\conf\apps\%APP_NAME%.conf ^(Port !APP_PORT!^)
)

echo.
echo ========================================================
echo    SELESAI! MENJALANKAN / RESTART SERVER DI BACKGROUND...
echo ========================================================
echo Akses di Server      : http://localhost:!APP_PORT!
echo Akses via Apache     : http://localhost/%APP_NAME%
echo Log server tersimpan : %BACKEND_DIR%\server.log
echo AutoStart Startup    : Aktif (via Rtkas-AutoStart.vbs)
echo.

:: Hentikan proses node server.js lama milik rtkas (jika sedang jalan) agar port bebas
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -like '*rtkas*server.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1

wscript.exe "%VBS_FILE%"
echo Server sudah dijalankan di background! Jendela ini aman untuk ditutup.
pause
