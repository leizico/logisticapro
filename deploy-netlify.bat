@echo off
chcp 65001 > nul
cls

echo ╔═══════════════════════════════════════════════════════════════════╗
echo ║                                                                   ║
echo ║          🚀 DEPLOY SAFRASUL - NETLIFY                             ║
echo ║          Deploy Automatizado para Produção                        ║
echo ║                                                                   ║
echo ╚═══════════════════════════════════════════════════════════════════╝
echo.

:: ==================================================================
:: CONFIGURAÇÃO
:: ==================================================================

set FRONTEND_DIR=%~dp0
set BUILD_DIR=dist

echo [1/6] 📋 Verificando pré-requisitos...
echo.

:: Verificar Node.js
echo ✓ Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Node.js não está instalado!
    echo.
    echo Por favor, instale o Node.js: https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo   ✓ Node.js %NODE_VERSION% instalado

:: Verificar npm
echo ✓ Verificando npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: npm não está instalado!
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo   ✓ npm %NPM_VERSION% instalado

echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: NETLIFY CLI
:: ==================================================================

echo [2/6] 📦 Verificando Netlify CLI...
echo.

netlify --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Netlify CLI não encontrado. Instalando...
    echo.
    echo    Isso pode levar alguns minutos...
    call npm install -g netlify-cli
    if errorlevel 1 (
        echo ❌ ERRO: Falha ao instalar Netlify CLI
        echo.
        echo Tente instalar manualmente:
        echo   npm install -g netlify-cli
        pause
        exit /b 1
    )
    echo   ✓ Netlify CLI instalado com sucesso!
) else (
    for /f "tokens=*" %%i in ('netlify --version') do set NETLIFY_VERSION=%%i
    echo   ✓ Netlify CLI já instalado: %NETLIFY_VERSION%
)

echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: INSTALAÇÃO DE DEPENDÊNCIAS
:: ==================================================================

echo [3/6] 📚 Instalando dependências do projeto...
echo.

if not exist "node_modules\" (
    echo ⚠️  Dependências não encontradas. Instalando...
    call npm install
    if errorlevel 1 (
        echo ❌ ERRO: Falha ao instalar dependências
        pause
        exit /b 1
    )
) else (
    echo   ✓ Dependências já instaladas
    echo   ℹ️  Para reinstalar, delete a pasta node_modules
)

echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: BUILD DA APLICAÇÃO
:: ==================================================================

echo [4/6] 🔨 Compilando aplicação para produção...
echo.

:: Limpar build anterior
if exist "%BUILD_DIR%\" (
    echo   🗑️  Limpando build anterior...
    rmdir /s /q "%BUILD_DIR%"
)

:: Build
echo   ⚙️  Executando: npm run build
echo.
call npm run build

if errorlevel 1 (
    echo.
    echo ❌ ERRO: Falha no build da aplicação!
    echo.
    echo Verifique os erros acima e tente novamente.
    pause
    exit /b 1
)

:: Verificar se o build foi criado
if not exist "%BUILD_DIR%\" (
    echo.
    echo ❌ ERRO: Pasta dist não foi criada!
    pause
    exit /b 1
)

echo.
echo   ✓ Build concluído com sucesso!
echo   📁 Arquivos gerados em: %BUILD_DIR%\

echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: AUTENTICAÇÃO NETLIFY
:: ==================================================================

echo [5/6] 🔐 Verificando autenticação Netlify...
echo.

:: Verificar se já está logado
netlify status >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Você não está autenticado no Netlify.
    echo.
    echo 📝 Opções de autenticação:
    echo    1. Login via navegador (Recomendado)
    echo    2. Usar token de acesso
    echo.
    choice /c 12 /n /m "Escolha uma opção (1 ou 2): "
    
    if errorlevel 2 (
        echo.
        echo 🔑 Para obter um token de acesso:
        echo    1. Acesse: https://app.netlify.com/user/applications
        echo    2. Clique em "New access token"
        echo    3. Copie o token gerado
        echo.
        set /p NETLIFY_TOKEN="Cole o token aqui: "
        set NETLIFY_AUTH_TOKEN=!NETLIFY_TOKEN!
        echo   ✓ Token configurado
    ) else (
        echo.
        echo 🌐 Abrindo navegador para login...
        echo    Autorize o acesso quando solicitado.
        echo.
        call netlify login
        if errorlevel 1 (
            echo ❌ ERRO: Falha na autenticação
            pause
            exit /b 1
        )
    )
) else (
    echo   ✓ Já autenticado no Netlify
)

echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: DEPLOY
:: ==================================================================

echo [6/6] 🚀 Fazendo deploy no Netlify...
echo.

echo 📝 Tipo de deploy:
echo    1. Deploy de Produção (recomendado)
echo    2. Deploy de Preview (teste)
echo.
choice /c 12 /n /m "Escolha uma opção (1 ou 2): "

if errorlevel 2 (
    echo.
    echo 🔍 Fazendo deploy de preview...
    echo.
    call netlify deploy --dir=%BUILD_DIR%
    
    if errorlevel 1 (
        echo.
        echo ❌ ERRO: Falha no deploy!
        pause
        exit /b 1
    )
    
    echo.
    echo ════════════════════════════════════════════════════════════════════
    echo.
    echo ✓ Deploy de preview concluído!
    echo.
    echo 📝 PRÓXIMOS PASSOS:
    echo    1. Teste o site no link de preview fornecido acima
    echo    2. Se estiver tudo OK, execute novamente e escolha "Produção"
    echo.
) else (
    echo.
    echo 🚀 Fazendo deploy de PRODUÇÃO...
    echo    ⚠️  Este deploy será público!
    echo.
    call netlify deploy --dir=%BUILD_DIR% --prod
    
    if errorlevel 1 (
        echo.
        echo ❌ ERRO: Falha no deploy!
        pause
        exit /b 1
    )
    
    echo.
    echo ════════════════════════════════════════════════════════════════════
    echo.
    echo ✅ DEPLOY CONCLUÍDO COM SUCESSO!
    echo.
    echo 🎉 Sua aplicação está no ar!
    echo.
    echo 📝 INFORMAÇÕES IMPORTANTES:
    echo    • URL fornecida acima
    echo    • Painel: https://app.netlify.com/
    echo    • Build automático: Configure no Git (opcional)
    echo.
    echo 🔧 CONFIGURAÇÕES RECOMENDADAS:
    echo    1. Configure domínio customizado (opcional)
    echo    2. Configure variáveis de ambiente no Netlify
    echo    3. Configure redirects se necessário
    echo.
)

echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: ESTATÍSTICAS DO BUILD
:: ==================================================================

echo 📊 ESTATÍSTICAS:
echo.

:: Contar arquivos
set FILE_COUNT=0
for /r "%BUILD_DIR%" %%f in (*) do set /a FILE_COUNT+=1
echo    Arquivos gerados: %FILE_COUNT%

:: Tamanho da pasta
for /f "tokens=3" %%a in ('dir "%BUILD_DIR%" /-c /s ^| find "bytes"') do set BUILD_SIZE=%%a
echo    Tamanho total: %BUILD_SIZE% bytes

echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: ==================================================================
:: FINALIZAÇÃO
:: ==================================================================

echo 💡 DICAS ÚTEIS:
echo.
echo    • Ver status: netlify status
echo    • Ver sites: netlify sites:list
echo    • Ver logs: netlify logs
echo    • Abrir dashboard: netlify open
echo    • Abrir site: netlify open:site
echo.
echo 📚 DOCUMENTAÇÃO:
echo    • Netlify Docs: https://docs.netlify.com/
echo    • Netlify CLI: https://cli.netlify.com/
echo.
echo ════════════════════════════════════════════════════════════════════
echo.

echo ✓ Script concluído!
echo.
pause
