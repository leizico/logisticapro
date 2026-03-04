@echo off
chcp 65001 > nul
cls

echo ════════════════════════════════════════════════════════════════════
echo.
echo          🚀 DEPLOY RÁPIDO NETLIFY - SAFRASUL
echo          Deploy Direto para Produção
echo.
echo ════════════════════════════════════════════════════════════════════
echo.

:: Build
echo [1/3] 🔨 Compilando aplicação...
call npm run build
if errorlevel 1 (
    echo ❌ Erro no build!
    pause
    exit /b 1
)

echo.
echo [2/3] 🚀 Fazendo deploy...
call netlify deploy --dir=dist --prod

if errorlevel 1 (
    echo ❌ Erro no deploy!
    pause
    exit /b 1
)

echo.
echo [3/3] ✅ Deploy concluído!
echo.
echo Para abrir o site: netlify open:site
echo Para ver status: netlify status
echo.
pause
