@echo off
REM Script para FORCAR importacao dos USERS
REM Apaga o realm e reimporta tudo
REM Autor: Equipa 3DF-04
REM Data: 12/11/2025

echo ========================================
echo  FORCANDO IMPORT DOS USERS
echo ========================================
echo.
echo Este script vai:
echo   1. Parar o Keycloak
echo   2. APAGAR TUDO (volume completo)
echo   3. Reiniciar e reimportar users
echo.
pause

echo.
echo [1/4] A parar o Keycloak...
docker-compose -f docker-compose.keycloak.yml down

echo.
echo [2/4] A APAGAR O VOLUME...
docker volume rm lei-sem5-pi-2025-26-3df-04-1_keycloak_data 2>nul
if %errorlevel% neq 0 (
    docker volume rm lei-sem5-pi-2025-26-3df-04_keycloak_data
)

echo.
echo [3/4] A iniciar Keycloak FRESH...
docker-compose -f docker-compose.keycloak.yml up -d

echo.
echo [4/4] A aguardar 60 segundos para startup completo...
echo Aguarda...
timeout /t 60 /nobreak >nul

echo.
echo ========================================
echo  PRONTO! USERS IMPORTADOS!
echo ========================================
echo.
echo Acede: http://localhost:8080
echo Login: admin / admin
echo Realm: PortManagement
echo.
echo USERS IMPORTADOS (passwords encriptadas - tens que resetar):
echo   1. admin@portmanagement.com (Administrator)
echo   2. logistics@portmanagement.com (LogisticsOperator)
echo   3. agent@portmanagement.com (ShippingAgentRepresentative)
echo.
echo IMPORTANTE:
echo   - Os users foram importados
echo   - As passwords estao encriptadas no JSON
echo   - Tens que RESETAR as passwords manualmente!
echo.
echo Como resetar passwords:
echo   1. Keycloak -^> Users -^> Seleciona o user
echo   2. Credentials -^> Reset password
echo   3. Define: password (ou outra)
echo   4. Temporary: OFF
echo   5. Save
echo.
pause
