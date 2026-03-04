@echo off
echo Compilando aplicação...
call npm run build

echo.
echo Iniciando serviços em tela cheia...

REM Iniciar Backend
start "Backend - Logística Pro" cmd /k "cd backend && npm run dev"

REM Aguardar backend iniciar
timeout /t 3 /nobreak

REM Iniciar Frontend com a aplicação compilada
start "Frontend - Logística Pro" cmd /k "npx serve -s dist -l 3000"

REM Aguardar frontend iniciar
timeout /t 2 /nobreak

REM Abrir navegador em tela cheia (modo kiosk)
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk --app=http://localhost:3000

echo.
echo Sistema iniciado em tela cheia!
echo Backend: http://localhost:3001
echo Frontend: http://localhost:3000
echo.
echo Pressione qualquer tecla para sair do modo tela cheia (Esc ou F11)
pause
