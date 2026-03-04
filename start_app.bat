@echo off
title Logística Pro - Iniciar Aplicação
color 0A

echo ========================================
echo   LOGÍSTICA PRO - INICIAR APLICAÇÃO
echo ========================================
echo.
echo Este script inicia o Backend e Frontend juntos.
echo.
echo Escolha o modo:
echo.
echo   1. Modo Desenvolvimento (com hot-reload)
echo   2. Modo Produção (otimizado, sem hot-reload)
echo.
set /p mode="Digite sua escolha (1 ou 2): "

if "%mode%"=="1" (
    echo.
    echo [INFO] Iniciando em modo DESENVOLVIMENTO...
    call start_services.bat
) else if "%mode%"=="2" (
    echo.
    echo [INFO] Iniciando em modo PRODUÇÃO...
    call start_production.bat
) else (
    echo.
    echo [ERRO] Opcao invalida! Use 1 ou 2.
    echo.
    pause
    exit /b 1
)
