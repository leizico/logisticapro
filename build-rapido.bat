@echo off
chcp 65001 > nul
cls

echo ════════════════════════════════════════════════════════════════════
echo.
echo          🚀 BUILD RÁPIDO - SAFRASUL
echo          Frontend + Backend
echo.
echo ════════════════════════════════════════════════════════════════════
echo.

set OUTPUT_DIR=%~dp0build-producao

:: Limpar
if exist "%OUTPUT_DIR%" rmdir /s /q "%OUTPUT_DIR%"
mkdir "%OUTPUT_DIR%\frontend"
mkdir "%OUTPUT_DIR%\backend"

:: Frontend
echo [1/2] 🔨 Build do Frontend...
call npm run build
if errorlevel 1 (
    echo ❌ Erro no build!
    pause
    exit /b 1
)
xcopy /E /I /Y "dist" "%OUTPUT_DIR%\frontend\dist\"

:: Backend
echo.
echo [2/2] 📦 Copiando Backend...
if exist "server" (
    cd server
    call npm install --production
    cd ..
    xcopy /E /I /Y "server\src" "%OUTPUT_DIR%\backend\src\"
    xcopy /E /I /Y "server\node_modules" "%OUTPUT_DIR%\backend\node_modules\"
    copy /Y "server\package.json" "%OUTPUT_DIR%\backend\"
    copy /Y "server\server.js" "%OUTPUT_DIR%\backend\" 2>nul
    copy /Y "server\index.js" "%OUTPUT_DIR%\backend\" 2>nul
    copy /Y "server\db.js" "%OUTPUT_DIR%\backend\" 2>nul
)

echo.
echo ════════════════════════════════════════════════════════════════════
echo ✅ BUILD CONCLUÍDO!
echo.
echo 📁 Pasta: build-producao\
echo    ├── frontend\dist\      ^(Netlify^)
echo    └── backend\            ^(Servidor^)
echo.
echo ════════════════════════════════════════════════════════════════════
echo.
pause
