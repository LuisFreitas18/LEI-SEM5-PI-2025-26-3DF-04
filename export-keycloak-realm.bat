@echo off
REM Script para exportar o realm do Keycloak para partilhar com a equipa
REM Autor: Equipa 3DF
REM Data: 05/11/2025

echo ========================================
echo  Exportar Realm do Keycloak
echo ========================================
echo.

REM Verificar se o container está a correr
docker ps | findstr port-management-keycloak >nul
if %errorlevel% neq 0 (
    echo [ERRO] O container 'port-management-keycloak' nao esta a correr!
    echo.
    echo Execute primeiro:
    echo   docker-compose -f docker-compose.keycloak.yml up -d
    echo.
    pause
    exit /b 1
)

echo [1/3] A exportar o realm do Keycloak...
docker exec -it port-management-keycloak /opt/keycloak/bin/kc.sh export --dir /tmp/export --realm PortManagement --users realm_file

if %errorlevel% neq 0 (
    echo [ERRO] Falha ao exportar o realm!
    pause
    exit /b 1
)

echo [2/3] A copiar o ficheiro exportado...
docker cp port-management-keycloak:/tmp/export/PortManagement-realm.json ./keycloak/imports/

if %errorlevel% neq 0 (
    echo [ERRO] Falha ao copiar o ficheiro!
    pause
    exit /b 1
)

echo [3/3] A limpar ficheiros temporarios no container...
docker exec -it port-management-keycloak rm -rf /tmp/export

echo.
echo ========================================
echo  Realm exportado com sucesso!
echo ========================================
echo.
echo Ficheiro criado: keycloak\imports\PortManagement-realm.json
echo.
echo Proximos passos:
echo   1. git add keycloak\imports\PortManagement-realm.json
echo   2. git commit -m "Update Keycloak realm configuration"
echo   3. git push
echo.
pause
