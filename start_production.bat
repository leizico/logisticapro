@echo off
title Logística Pro - Modo Produção
color 0B

echo ========================================
echo   LOGÍSTICA PRO - MODO PRODUÇÃO
echo ========================================
echo.

:: Verificar se Node.js está instalado
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado! Por favor, instale o Node.js primeiro.
    pause
    exit /b 1
)

:: Verificar se o banco de dados foi inicializado
if not exist "backend\.env" (
    echo [ERRO] Arquivo .env nao encontrado no backend!
    echo [ERRO] Por favor, crie o arquivo backend\.env com as configuracoes do banco.
    echo.
    echo Exemplo de .env:
    echo   DB_HOST=localhost
    echo   DB_USER=root
    echo   DB_PASSWORD=sua_senha
    echo   DB_NAME=logistica_pro
    echo   JWT_SECRET=seu_secret_aqui
    echo   PORT=3001
    echo.
    pause
    exit /b 1
)

:: 1. Instalar dependências do backend (se necessário)
echo [INFO] Verificando dependencias do backend...
cd backend
if not exist "node_modules" (
    echo [INFO] Instalando dependencias do backend...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias do backend!
        cd ..
        pause
        exit /b 1
    )
)
cd ..

:: 2. Construir o Frontend
echo [INFO] Construindo o frontend para producao...
if not exist "node_modules" (
    echo [INFO] Instalando dependencias do frontend...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias do frontend!
        pause
        exit /b 1
    )
)

echo [INFO] Compilando aplicacao React...
call npm run build
if %errorlevel% neq 0 (
    echo [ERRO] Falha ao compilar o frontend!
    pause
    exit /b 1
)

:: 3. Verificar se a pasta dist foi criada
if not exist "dist" (
    echo [ERRO] Pasta dist nao foi criada! Build falhou.
    pause
    exit /b 1
)

echo [INFO] Build concluido com sucesso!
echo.

:: 4. Iniciar o servidor integrado (Backend + Frontend)
echo ========================================
echo   INICIANDO SERVIDOR DE PRODUÇÃO
echo ========================================
echo.
echo [INFO] O Backend agora serve o Frontend estatico.
echo [INFO] Acesse: http://localhost:3001
echo.
echo [INFO] Pressione Ctrl+C para parar o servidor.
echo.

cd backend
node server.js

:: Se o servidor parar, voltar para o diretório raiz
cd ..
pause
