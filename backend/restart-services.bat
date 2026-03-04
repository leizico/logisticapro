@echo off
echo ========================================
echo   Reiniciar Servicos - Logistica Pro
echo ========================================
echo.

echo [1/4] Parando processos Node.js...
taskkill /F /IM node.exe 2>nul
if %errorlevel% equ 0 (
    echo    ✅ Processos Node.js finalizados
) else (
    echo    ℹ️  Nenhum processo Node.js rodando
)
echo.

echo [2/4] Verificando MySQL...
net start | findstr -i mysql >nul
if %errorlevel% equ 0 (
    echo    ✅ MySQL esta rodando
) else (
    echo    ⚠️  MySQL NAO esta rodando
    echo    Tentando iniciar MySQL...
    net start MySQL80 2>nul
    if %errorlevel% equ 0 (
        echo    ✅ MySQL iniciado com sucesso!
    ) else (
        echo    ❌ Falha ao iniciar MySQL
        echo    Execute manualmente: net start MySQL80
    )
)
echo.

echo [3/4] Testando conexao com banco de dados...
node check-mysql.js
echo.

echo [4/4] Iniciando servidor backend...
echo    Para iniciar o backend, execute em outro terminal:
echo    cd "C:\logistica-pro\backend"
echo    npm start
echo.

echo ========================================
echo   Processo concluido!
echo ========================================
echo.
echo Proximos passos:
echo 1. Abra um novo terminal
echo 2. cd "C:\logistica-pro\backend"
echo 3. npm start
echo.
echo Para o frontend (em outro terminal):
echo 1. cd "C:\logistica-pro"
echo 2. npm run dev
echo.
pause
