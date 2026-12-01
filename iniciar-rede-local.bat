@echo off
setlocal
chcp 65001 >nul
title Aula prof isa - Servidor Rede Local

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale o Node.js e tente novamente.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Instalando dependencias pela primeira vez...
  call npm install
  if errorlevel 1 (
    echo [ERRO] Falha ao instalar dependencias.
    pause
    exit /b 1
  )
)

set "LOCAL_IP="
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Sort-Object InterfaceMetric | Select-Object -First 1 -ExpandProperty IPAddress)"`) do (
  set "LOCAL_IP=%%i"
)

cls
echo ============================================================
echo   Aula prof isa - Servidor acessivel na mesma rede (Wi-Fi/LAN)
echo ============================================================
echo.
echo   Neste computador:  http://localhost:3000
if defined LOCAL_IP (
  echo   Na mesma rede:     http://%LOCAL_IP%:3000
) else (
  echo   Na mesma rede:     use o IPv4 deste PC com :3000
)
echo.
echo   Dica: se outro aparelho nao conectar, aceite a permissao
echo   do Firewall do Windows para o Node.js na rede Privada.
echo   Para encerrar o servidor, feche esta janela ou aperte Ctrl+C.
echo ============================================================
echo.

start "" /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

call npx next dev -H 0.0.0.0 -p 3000

echo.
echo O servidor foi encerrado.
pause
