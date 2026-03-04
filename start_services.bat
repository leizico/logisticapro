@echo off
title Logística Pro - Iniciando Serviços
color 0A

echo ========================================
echo   LOGÍSTICA PRO - INICIANDO SERVIÇOS
echo ========================================
echo.

:: Verificar se Node.js está instalado
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado! Por favor, instale o Node.js primeiro.
    pause
    exit /b 1
)

:: Verificar se as dependências estão instaladas
if not exist "node_modules" (
    echo [AVISO] Dependencias do frontend nao encontradas. Instalando...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias do frontend!
        pause
        exit /b 1
    )
)

if not exist "backend\node_modules" (
    echo [AVISO] Dependencias do backend nao encontradas. Instalando...
    cd backend
    call npm install
    cd ..
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias do backend!
        pause
        exit /b 1
    )
)

:: Verificar se o banco de dados foi inicializado
echo [INFO] Verificando banco de dados...
if not exist "backend\.env" (
    echo [AVISO] Arquivo .env nao encontrado no backend!
    echo [AVISO] Por favor, crie o arquivo backend\.env com as configuracoes do banco.
    echo.
)

:: Executar seed do banco (opcional, não bloqueia se falhar)
echo [INFO] Executando seed do banco de dados...
call node backend/seed.js >nul 2>&1

:: Iniciar Backend
echo.
echo [INFO] Iniciando Backend na porta 3001...
start "Backend - Logística Pro" cmd /k "cd /d %~dp0backend && echo [BACKEND] Iniciando servidor... && npm run dev"

:: Aguardar um pouco para o backend iniciar
timeout /t 3 /nobreak >nul

:: Iniciar Frontend
echo [INFO] Iniciando Frontend na porta 3000...
start "Frontend - Logística Pro" cmd /k "cd /d %~dp0 && echo [FRONTEND] Iniciando aplicacao... && npm run dev"

:: Aguardar um pouco para o frontend iniciar
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo   SERVIÇOS INICIADOS COM SUCESSO!
echo ========================================
echo.
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:3000
echo.
echo [INFO] Duas janelas foram abertas:
echo        - Backend:  Servidor API e banco de dados
echo        - Frontend: Interface web da aplicacao
echo.
echo [DICA] Para parar os servicos, feche as janelas do Backend e Frontend.
echo.
pause
