@echo off

echo ========================================
echo PostgreSQL Connection Setup
echo ========================================
echo.

REM Default values for team
set default_host=vsgate-s1.dei.isep.ipp.pt
set default_port=11038
set default_database=PortManagementDB
set default_username=postgres
set default_password=csmQnvpc1Fso

echo Default Configuration:
echo   Host: %default_host%
echo   Port: %default_port%
echo   Database: %default_database%
echo   Username: %default_username%
echo.

set /p use_default="Use default configuration? (y/n) [y]: "
if /i "%use_default%"=="n" goto custom_config

REM Use default configuration
set host=%default_host%
set port=%default_port%
set db_name=%default_database%
set username=%default_username%
set password=%default_password%
goto build_connection

:custom_config
set /p host="Enter PostgreSQL host: "
if "%host%"=="" set host=%default_host%

set /p port="Enter PostgreSQL port [%default_port%]: "
if "%port%"=="" set port=%default_port%

set /p db_name="Enter database name [%default_database%]: "
if "%db_name%"=="" set db_name=%default_database%

set /p username="Enter username [%default_username%]: "
if "%username%"=="" set username=%default_username%

set /p password="Enter password: "
if "%password%"=="" set password=%default_password%

:build_connection
set /p ssl_mode="SSL Mode? (Disable/Prefer/Require) [Prefer]: "
if "%ssl_mode%"=="" set ssl_mode=Prefer

echo.
echo Updating appsettings.json...
echo Updating appsettings.Development.json...

set "connection_string=Host=%host%;Port=%port%;Database=%db_name%;Username=%username%;Password=%password%;SSL Mode=%ssl_mode%;Trust Server Certificate=true;"

powershell -Command "$json = Get-Content 'appsettings.json' | ConvertFrom-Json; $json.ConnectionStrings.DefaultConnection = '%connection_string%'; $json | ConvertTo-Json -Depth 10 | Set-Content 'appsettings.json'"
powershell -Command "$json = Get-Content 'appsettings.Development.json' | ConvertFrom-Json; $json.ConnectionStrings.DefaultConnection = '%connection_string%'; $json | ConvertTo-Json -Depth 10 | Set-Content 'appsettings.Development.json'"

echo.
echo ========================================
echo Configuration updated successfully!
echo ========================================
echo.
echo Connection String:
echo %connection_string%
echo.

set /p run_migrations="Run migrations now? (y/n) [y]: "
if /i "%run_migrations%"=="n" goto end

echo.
echo Running migrations...
dotnet ef database update

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Setup completed successfully!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo Migration failed. Check errors above.
    echo ========================================
)

:end
echo.
pause
