@echo off
echo ========================================
echo   Logistica Pro - Build de Producao
echo ========================================
echo.
echo Este script ira gerar uma versao completa
echo do sistema pronta para deploy no servidor
echo do cliente, SEM codigo-fonte.
echo.
pause
echo.

echo [1/8] Limpando builds anteriores...
if exist "production-build" rd /s /q "production-build"
mkdir "production-build"
mkdir "production-build\frontend"
mkdir "production-build\backend"
echo    ✅ Pastas criadas
echo.

echo [2/8] Compilando Frontend (React + Vite)...
call npm run build
if %errorlevel% neq 0 (
    echo    ❌ Erro ao compilar frontend
    pause
    exit /b 1
)
echo    ✅ Frontend compilado
echo.

echo [3/8] Copiando arquivos do Frontend...
xcopy /E /I /Y "dist\*" "production-build\frontend\"
echo    ✅ Frontend copiado
echo.

echo [4/8] Preparando Backend...
cd backend
echo    Instalando dependencias de producao...
call npm install --production
if %errorlevel% neq 0 (
    echo    ⚠️  Aviso: Erro ao instalar dependencias
)
cd ..
echo    ✅ Backend preparado
echo.

echo [5/8] Copiando arquivos do Backend...
xcopy /I /Y "backend\server.js" "production-build\backend\"
xcopy /I /Y "backend\db.js" "production-build\backend\"
xcopy /I /Y "backend\schemas.js" "production-build\backend\"
xcopy /I /Y "backend\package.json" "production-build\backend\"
xcopy /I /Y "backend\package-lock.json" "production-build\backend\"
xcopy /I /Y "backend\.env.example" "production-build\backend\"

REM Copiar pasta src completa
xcopy /E /I /Y "backend\src\*" "production-build\backend\src\"

REM Copiar node_modules de producao
if exist "backend\node_modules" (
    echo    Copiando dependencias...
    xcopy /E /I /Y "backend\node_modules\*" "production-build\backend\node_modules\"
)
echo    ✅ Backend copiado
echo.

echo [6/8] Criando scripts de inicializacao...

REM Script de start para Windows
echo @echo off > "production-build\start-windows.bat"
echo echo ======================================== >> "production-build\start-windows.bat"
echo echo   Logistica Pro - Iniciando Sistema >> "production-build\start-windows.bat"
echo echo ======================================== >> "production-build\start-windows.bat"
echo echo. >> "production-build\start-windows.bat"
echo echo [1/2] Iniciando Backend... >> "production-build\start-windows.bat"
echo start "Backend" cmd /k "cd backend && node server.js" >> "production-build\start-windows.bat"
echo echo     ✅ Backend iniciado >> "production-build\start-windows.bat"
echo echo. >> "production-build\start-windows.bat"
echo timeout /t 3 /nobreak ^>nul >> "production-build\start-windows.bat"
echo echo [2/2] Abrindo Frontend no navegador... >> "production-build\start-windows.bat"
echo start http://localhost:3001 >> "production-build\start-windows.bat"
echo echo. >> "production-build\start-windows.bat"
echo echo ======================================== >> "production-build\start-windows.bat"
echo echo   Sistema iniciado com sucesso! >> "production-build\start-windows.bat"
echo echo ======================================== >> "production-build\start-windows.bat"
echo echo. >> "production-build\start-windows.bat"
echo echo Backend: http://localhost:5000 >> "production-build\start-windows.bat"
echo echo Frontend: Abra os arquivos em frontend/ >> "production-build\start-windows.bat"
echo echo. >> "production-build\start-windows.bat"
echo pause >> "production-build\start-windows.bat"

REM Script de start para Linux
echo #!/bin/bash > "production-build\start-linux.sh"
echo echo "========================================" >> "production-build\start-linux.sh"
echo echo "  Logistica Pro - Iniciando Sistema" >> "production-build\start-linux.sh"
echo echo "========================================" >> "production-build\start-linux.sh"
echo echo "" >> "production-build\start-linux.sh"
echo echo "[1/1] Iniciando Backend..." >> "production-build\start-linux.sh"
echo cd backend >> "production-build\start-linux.sh"
echo node server.js >> "production-build\start-linux.sh"

echo    ✅ Scripts criados
echo.

echo [7/8] Criando documentacao de deploy...

echo # Logistica Pro - Guia de Instalacao > "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ## Pre-requisitos >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo - Node.js 18+ instalado >> "production-build\INSTALACAO.md"
echo - MySQL 8.0+ instalado e rodando >> "production-build\INSTALACAO.md"
echo - Porta 5000 disponivel para o backend >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ## Instalacao >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ### 1. Configurar Banco de Dados >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ```sql >> "production-build\INSTALACAO.md"
echo CREATE DATABASE IF NOT EXISTS logistica_pro; >> "production-build\INSTALACAO.md"
echo ``` >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ### 2. Configurar Backend >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo 1. Entre na pasta backend >> "production-build\INSTALACAO.md"
echo 2. Copie .env.example para .env >> "production-build\INSTALACAO.md"
echo 3. Edite o .env com suas configuracoes >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ### 3. Instalar Dependencias >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ```bash >> "production-build\INSTALACAO.md"
echo cd backend >> "production-build\INSTALACAO.md"
echo npm install --production >> "production-build\INSTALACAO.md"
echo ``` >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ### 4. Iniciar Sistema >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo **Windows:** >> "production-build\INSTALACAO.md"
echo ```bash >> "production-build\INSTALACAO.md"
echo start-windows.bat >> "production-build\INSTALACAO.md"
echo ``` >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo **Linux:** >> "production-build\INSTALACAO.md"
echo ```bash >> "production-build\INSTALACAO.md"
echo chmod +x start-linux.sh >> "production-build\INSTALACAO.md"
echo ./start-linux.sh >> "production-build\INSTALACAO.md"
echo ``` >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo ### 5. Acessar Sistema >> "production-build\INSTALACAO.md"
echo. >> "production-build\INSTALACAO.md"
echo Backend API: http://localhost:5000 >> "production-build\INSTALACAO.md"
echo Frontend: Servir pasta frontend/ com um servidor web >> "production-build\INSTALACAO.md"

echo    ✅ Documentacao criada
echo.

echo [8/8] Compactando para distribuicao...
if exist "logistica-pro-production.zip" del "logistica-pro-production.zip"
powershell -command "Compress-Archive -Path 'production-build\*' -DestinationPath 'logistica-pro-production.zip'"
echo    ✅ Arquivo ZIP criado: logistica-pro-production.zip
echo.

echo ========================================
echo   Build Concluido com Sucesso!
echo ========================================
echo.
echo 📦 Arquivo gerado: logistica-pro-production.zip
echo 📂 Pasta: production-build\
echo.
echo O que foi incluido:
echo ✅ Frontend compilado (sem codigo-fonte)
echo ✅ Backend (apenas arquivos necessarios)
echo ✅ Dependencias de producao
echo ✅ Scripts de inicializacao
echo ✅ Documentacao de instalacao
echo.
echo O que NAO foi incluido:
echo ❌ Codigo-fonte React/TypeScript
echo ❌ node_modules de desenvolvimento
echo ❌ Arquivos de configuracao do projeto
echo ❌ Git, testes, etc
echo.
echo Envie o arquivo logistica-pro-production.zip
echo para o cliente!
echo.
pause
