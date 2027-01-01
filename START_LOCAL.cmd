@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js y npm no estan disponibles. Instala Node.js 22.12 o posterior.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\vite.cmd" (
  echo Instalando dependencias locales...
  call npm install
  if errorlevel 1 (
    echo Error de instalacion. Comprueba tu conexion.
    pause
    exit /b 1
  )
)
echo Bush Flight v0.4.0 - servidor local
echo Para detenerlo, pulsa Ctrl+C.
if /I "%~1"=="leis" (
  call npm run dev -- --open "/?scenario=leis"
) else (
  call npm run dev -- --open
)
pause
