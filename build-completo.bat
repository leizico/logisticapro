@echo off
chcp 65001 > nul
cls

echo ╔═══════════════════════════════════════════════════════════════════╗
echo ║                                                                   ║
echo ║          🏗️  BUILD COMPLETO - SAFRASUL LOGÍSTICA PRO              ║
echo ║          Frontend + Backend para Produção                         ║
echo ║                                                                   ║
echo ╚═══════════════════════════════════════════════════════════════════╝
echo.

set PROJECT_ROOT=%~dp0
set FRONTEND_DIR=%PROJECT_ROOT%
set BACKEND_DIR=%PROJECT_ROOT%server
set OUTPUT_DIR=%PROJECT_ROOT%build-producao
set TIMESTAMP=%date:~-4%%date:~3,2%%date:~0,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set TIMESTAMP=%TIMESTAMP: =0%

echo ════════════════════════════════════════════════════════════════════
echo 📋 CONFIGURAÇÃO
echo ════════════════════════════════════════════════════════════════════
echo.
echo 📁 Diretório do projeto: %PROJECT_ROOT%
echo 📁 Frontend: %FRONTEND_DIR%
echo 📁 Backend: %BACKEND_DIR%
echo 📁 Saída: %OUTPUT_DIR%
echo 🕒 Timestamp: %TIMESTAMP%
echo.

:: ==================================================================
:: LIMPEZA
:: ==================================================================

echo ════════════════════════════════════════════════════════════════════
echo [1/6] 🧹 Limpando builds anteriores...
echo ════════════════════════════════════════════════════════════════════
echo.

if exist "%OUTPUT_DIR%" (
    echo ✓ Removendo pasta de build anterior...
    rmdir /s /q "%OUTPUT_DIR%"
)

echo ✓ Criando estrutura de pastas...
mkdir "%OUTPUT_DIR%"
mkdir "%OUTPUT_DIR%\frontend"
mkdir "%OUTPUT_DIR%\backend"
mkdir "%OUTPUT_DIR%\docs"

echo.
echo ════════════════════════════════════════════════════════════════════
echo [2/6] 🔨 BUILD DO FRONTEND
echo ════════════════════════════════════════════════════════════════════
echo.

cd "%FRONTEND_DIR%"

echo ✓ Instalando dependências do frontend...
call npm install --production=false
if errorlevel 1 (
    echo ❌ ERRO: Falha ao instalar dependências do frontend!
    pause
    exit /b 1
)

echo.
echo ✓ Compilando frontend para produção...
call npm run build
if errorlevel 1 (
    echo ❌ ERRO: Falha no build do frontend!
    pause
    exit /b 1
)

echo.
echo ✓ Copiando arquivos do frontend...
xcopy /E /I /Y "dist" "%OUTPUT_DIR%\frontend\dist\"
if errorlevel 1 (
    echo ❌ ERRO: Falha ao copiar arquivos do frontend!
    pause
    exit /b 1
)

:: Copiar arquivos de configuração do frontend
copy /Y "package.json" "%OUTPUT_DIR%\frontend\"
copy /Y "vite.config.ts" "%OUTPUT_DIR%\frontend\"
if exist "netlify.toml" copy /Y "netlify.toml" "%OUTPUT_DIR%\frontend\"
if exist ".gitignore" copy /Y ".gitignore" "%OUTPUT_DIR%\frontend\"

echo ✓ Frontend compilado com sucesso!

echo.
echo ════════════════════════════════════════════════════════════════════
echo [3/6] 📦 PREPARANDO BACKEND
echo ════════════════════════════════════════════════════════════════════
echo.

if not exist "%BACKEND_DIR%" (
    echo ⚠️  Pasta server não encontrada!
    echo    Pulando preparação do backend...
    goto :SKIP_BACKEND
)

cd "%BACKEND_DIR%"

echo ✓ Instalando dependências do backend...
call npm install --production
if errorlevel 1 (
    echo ❌ ERRO: Falha ao instalar dependências do backend!
    pause
    exit /b 1
)

echo.
echo ✓ Copiando arquivos do backend...

:: Copiar código fonte
xcopy /E /I /Y "src" "%OUTPUT_DIR%\backend\src\"
xcopy /E /I /Y "routes" "%OUTPUT_DIR%\backend\routes\" 2>nul
xcopy /E /I /Y "controllers" "%OUTPUT_DIR%\backend\controllers\" 2>nul
xcopy /E /I /Y "models" "%OUTPUT_DIR%\backend\models\" 2>nul
xcopy /E /I /Y "middleware" "%OUTPUT_DIR%\backend\middleware\" 2>nul
xcopy /E /I /Y "utils" "%OUTPUT_DIR%\backend\utils\" 2>nul

:: Copiar node_modules (apenas produção)
echo ✓ Copiando node_modules (produção)...
xcopy /E /I /Y "node_modules" "%OUTPUT_DIR%\backend\node_modules\"

:: Copiar arquivos de configuração
copy /Y "package.json" "%OUTPUT_DIR%\backend\"
copy /Y "package-lock.json" "%OUTPUT_DIR%\backend\" 2>nul
if exist "db.js" copy /Y "db.js" "%OUTPUT_DIR%\backend\"
if exist "server.js" copy /Y "server.js" "%OUTPUT_DIR%\backend\"
if exist "index.js" copy /Y "index.js" "%OUTPUT_DIR%\backend\"
if exist "app.js" copy /Y "app.js" "%OUTPUT_DIR%\backend\"

:: Criar arquivo .env de exemplo
echo ✓ Criando arquivo .env de exemplo...
(
echo # ═══════════════════════════════════════════════════════════════════
echo # CONFIGURAÇÃO DO BACKEND - SAFRASUL LOGÍSTICA PRO
echo # ═══════════════════════════════════════════════════════════════════
echo.
echo # BANCO DE DADOS MYSQL
echo DB_HOST=localhost
echo DB_USER=root
echo DB_PASSWORD=sua_senha_aqui
echo DB_NAME=logistica_pro
echo DB_PORT=3306
echo.
echo # SERVIDOR
echo PORT=5000
echo NODE_ENV=production
echo.
echo # JWT
echo JWT_SECRET=sua_chave_secreta_super_segura_aqui_mude_isso
echo JWT_EXPIRES_IN=7d
echo.
echo # CORS
echo FRONTEND_URL=https://seu-dominio.com
echo.
echo # UPLOADS
echo UPLOAD_DIR=./uploads
echo MAX_FILE_SIZE=10485760
echo.
) > "%OUTPUT_DIR%\backend\.env.example"

echo ✓ Backend preparado com sucesso!

:SKIP_BACKEND

echo.
echo ════════════════════════════════════════════════════════════════════
echo [4/6] 📄 CRIANDO SCRIPTS DE INICIALIZAÇÃO
echo ════════════════════════════════════════════════════════════════════
echo.

:: Script para iniciar backend (Windows)
echo ✓ Criando start-backend.bat...
(
echo @echo off
echo chcp 65001 ^> nul
echo cls
echo.
echo ════════════════════════════════════════════════════════════════════
echo 🚀 INICIANDO BACKEND - SAFRASUL LOGÍSTICA PRO
echo ════════════════════════════════════════════════════════════════════
echo.
echo ✓ Verificando arquivo .env...
echo.
if not exist ".env" ^(
    echo ❌ ERRO: Arquivo .env não encontrado!
    echo.
    echo Por favor, crie o arquivo .env baseado no .env.example
    echo.
    pause
    exit /b 1
^)
echo.
echo ✓ Iniciando servidor...
echo.
node server.js
) > "%OUTPUT_DIR%\backend\start-backend.bat"

:: Script para iniciar backend (Linux)
echo ✓ Criando start-backend.sh...
(
echo #!/bin/bash
echo.
echo echo "════════════════════════════════════════════════════════════════════"
echo echo "🚀 INICIANDO BACKEND - SAFRASUL LOGÍSTICA PRO"
echo echo "════════════════════════════════════════════════════════════════════"
echo echo ""
echo.
echo if [ ! -f ".env" ]; then
echo     echo "❌ ERRO: Arquivo .env não encontrado!"
echo     echo ""
echo     echo "Por favor, crie o arquivo .env baseado no .env.example"
echo     echo ""
echo     exit 1
echo fi
echo.
echo echo "✓ Iniciando servidor..."
echo echo ""
echo.
echo node server.js
) > "%OUTPUT_DIR%\backend\start-backend.sh"

:: Script para iniciar com PM2
echo ✓ Criando ecosystem.config.js ^(PM2^)...
(
echo module.exports = {
echo   apps: [{
echo     name: 'safrasul-backend',
echo     script: './server.js',
echo     instances: 1,
echo     autorestart: true,
echo     watch: false,
echo     max_memory_restart: '1G',
echo     env: {
echo       NODE_ENV: 'production'
echo     }
echo   }]
echo };
) > "%OUTPUT_DIR%\backend\ecosystem.config.js"

echo ✓ Scripts de inicialização criados!

echo.
echo ════════════════════════════════════════════════════════════════════
echo [5/6] 📚 GERANDO DOCUMENTAÇÃO
echo ════════════════════════════════════════════════════════════════════
echo.

:: Copiar documentações existentes
if exist "GUIA-DEPLOY-NETLIFY.md" copy /Y "GUIA-DEPLOY-NETLIFY.md" "%OUTPUT_DIR%\docs\"
if exist "GUIA-DEPLOY-CLIENTE.md" copy /Y "GUIA-DEPLOY-CLIENTE.md" "%OUTPUT_DIR%\docs\"
if exist "README-DEPLOY.md" copy /Y "README-DEPLOY.md" "%OUTPUT_DIR%\docs\"
if exist "OTIMIZACOES-BUILD.md" copy /Y "OTIMIZACOES-BUILD.md" "%OUTPUT_DIR%\docs\"
if exist "RESULTADOS-OTIMIZACAO.md" copy /Y "RESULTADOS-OTIMIZACAO.md" "%OUTPUT_DIR%\docs\"
if exist "PALETA-SAFRASUL.md" copy /Y "PALETA-SAFRASUL.md" "%OUTPUT_DIR%\docs\"

:: Criar README principal
echo ✓ Criando README.md...
(
echo # 🚀 Safrasul Logística Pro - Build de Produção
echo.
echo **Data do Build:** %date% %time%
echo **Versão:** 1.0.0
echo.
echo ## 📦 Conteúdo
echo.
echo Este pacote contém a versão de produção completa do sistema Safrasul Logística Pro.
echo.
echo ### **Estrutura:**
echo.
echo ```
echo build-producao/
echo ├── frontend/              # Aplicação web compilada
echo │   ├── dist/              # Arquivos estáticos prontos para deploy
echo │   ├── package.json
echo │   ├── vite.config.ts
echo │   └── netlify.toml       # Configuração Netlify
echo │
echo ├── backend/               # Servidor Node.js
echo │   ├── src/               # Código fonte
echo │   ├── node_modules/      # Dependências
echo │   ├── package.json
echo │   ├── server.js          # Arquivo principal
echo │   ├── .env.example       # Configurações de exemplo
echo │   ├── start-backend.bat  # Iniciar no Windows
echo │   ├── start-backend.sh   # Iniciar no Linux
echo │   └── ecosystem.config.js # PM2 config
echo │
echo └── docs/                  # Documentação
echo     ├── GUIA-DEPLOY-NETLIFY.md
echo     ├── README-DEPLOY.md
echo     └── ...
echo ```
echo.
echo ## 🚀 Deploy
echo.
echo ### **Frontend ^(Netlify^):**
echo.
echo 1. Acesse: https://app.netlify.com/
echo 2. Clique em "Add new site" → "Deploy manually"
echo 3. Arraste a pasta `frontend/dist/` para o upload
echo 4. Pronto! Site publicado
echo.
echo **Ou use o CLI:**
echo ```bash
echo cd frontend
echo netlify deploy --dir=dist --prod
echo ```
echo.
echo ### **Backend ^(Servidor Próprio^):**
echo.
echo **Windows:**
echo ```bash
echo cd backend
echo.
echo # 1. Configurar .env
echo copy .env.example .env
echo notepad .env
echo.
echo # 2. Iniciar servidor
echo start-backend.bat
echo ```
echo.
echo **Linux:**
echo ```bash
echo cd backend
echo.
echo # 1. Configurar .env
echo cp .env.example .env
echo nano .env
echo.
echo # 2. Tornar script executável
echo chmod +x start-backend.sh
echo.
echo # 3. Iniciar servidor
echo ./start-backend.sh
echo ```
echo.
echo **Com PM2 ^(Recomendado para produção^):**
echo ```bash
echo cd backend
echo.
echo # 1. Instalar PM2
echo npm install -g pm2
echo.
echo # 2. Configurar .env
echo cp .env.example .env
echo nano .env
echo.
echo # 3. Iniciar com PM2
echo pm2 start ecosystem.config.js
echo.
echo # 4. Salvar configuração
echo pm2 save
echo pm2 startup
echo ```
echo.
echo ## ⚙️ Configuração do Backend
echo.
echo **Edite o arquivo `.env`:**
echo.
echo ```env
echo DB_HOST=localhost
echo DB_USER=root
echo DB_PASSWORD=sua_senha
echo DB_NAME=logistica_pro
echo PORT=5000
echo JWT_SECRET=chave_secreta_forte
echo FRONTEND_URL=https://seu-dominio.com
echo ```
echo.
echo ## 🗄️ Banco de Dados
echo.
echo 1. Criar banco MySQL:
echo    ```sql
echo    CREATE DATABASE logistica_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
echo    ```
echo.
echo 2. Importar estrutura ^(se houver arquivo SQL^)
echo.
echo 3. Configurar usuário:
echo    ```sql
echo    CREATE USER 'logistica'@'localhost' IDENTIFIED BY 'senha_forte';
echo    GRANT ALL PRIVILEGES ON logistica_pro.* TO 'logistica'@'localhost';
echo    FLUSH PRIVILEGES;
echo    ```
echo.
echo ## 🔒 Segurança
echo.
echo - **Altere o `JWT_SECRET`** para uma chave forte e única
echo - **Configure CORS** corretamente com o domínio do frontend
echo - **Use HTTPS** em produção
echo - **Não exponha o `.env`** publicamente
echo - **Configure firewall** para proteger o backend
echo.
echo ## 📊 Monitoramento
echo.
echo **Com PM2:**
echo ```bash
echo pm2 status          # Ver status
echo pm2 logs            # Ver logs
echo pm2 restart all     # Reiniciar
echo pm2 stop all        # Parar
echo ```
echo.
echo ## 🆘 Suporte
echo.
echo Consulte a documentação em `docs/` para mais informações.
echo.
echo ---
echo.
echo **Build gerado em:** %date% %time%
) > "%OUTPUT_DIR%\README.md"

echo ✓ Documentação criada!

echo.
echo ════════════════════════════════════════════════════════════════════
echo [6/6] 📊 RELATÓRIO DO BUILD
echo ════════════════════════════════════════════════════════════════════
echo.

:: Contar arquivos do frontend
for /f %%A in ('dir /a-d /s /b "%OUTPUT_DIR%\frontend\dist" 2^>nul ^| find /c /v ""') do set FRONTEND_FILES=%%A

:: Tamanho da pasta frontend
for /f "tokens=3" %%a in ('dir "%OUTPUT_DIR%\frontend\dist" /-c /s ^| find "bytes"') do set FRONTEND_SIZE=%%a

:: Contar arquivos do backend
for /f %%A in ('dir /a-d /s /b "%OUTPUT_DIR%\backend" 2^>nul ^| find /c /v ""') do set BACKEND_FILES=%%A

echo ✅ BUILD CONCLUÍDO COM SUCESSO!
echo.
echo 📊 ESTATÍSTICAS:
echo.
echo    Frontend:
echo       • Arquivos: %FRONTEND_FILES%
echo       • Tamanho: %FRONTEND_SIZE% bytes
echo       • Localização: frontend\dist\
echo.
echo    Backend:
echo       • Arquivos: %BACKEND_FILES%
echo       • Localização: backend\
echo       • Scripts: start-backend.bat / .sh
echo.
echo 📁 ESTRUTURA:
echo.
echo    build-producao\
echo    ├── frontend\
echo    │   └── dist\          ^(pronto para Netlify^)
echo    ├── backend\
echo    │   ├── src\
echo    │   ├── node_modules\
echo    │   └── .env.example   ^(CONFIGURE ANTES DE USAR!^)
echo    ├── docs\
echo    └── README.md
echo.
echo ════════════════════════════════════════════════════════════════════
echo.
echo 🎯 PRÓXIMOS PASSOS:
echo.
echo    1. FRONTEND ^(Netlify^):
echo       cd build-producao\frontend
echo       netlify deploy --dir=dist --prod
echo.
echo    2. BACKEND ^(Servidor^):
echo       cd build-producao\backend
echo       copy .env.example .env
echo       notepad .env              ^(CONFIGURAR!^)
echo       start-backend.bat
echo.
echo    3. Consultar documentação:
echo       build-producao\README.md
echo.
echo ════════════════════════════════════════════════════════════════════
echo.
echo 💡 DICAS:
echo.
echo    • Leia o README.md para instruções detalhadas
echo    • Configure o .env antes de iniciar o backend
echo    • Use PM2 em produção para auto-restart
echo    • Mantenha backups regulares do banco de dados
echo.
echo ════════════════════════════════════════════════════════════════════
echo.

pause
