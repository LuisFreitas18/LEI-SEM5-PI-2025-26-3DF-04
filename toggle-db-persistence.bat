@echo off

:menu
echo.
echo Port Management - Toggle Database Persistence (ASP.NET Core ENVIRONMENT)
echo.
echo 1) Enable persistence (true) - use SQL Server (Development)
echo 2) Disable persistence (false) - use In-Memory Database (Testing)
echo 0) Exit
echo.
set /p choice="Choose (0-2): "

if "%choice%"=="1" (
    powershell -Command "(Get-Content 'Properties\launchSettings.json') -replace '\"ASPNETCORE_ENVIRONMENT\": \"Testing\"', '\"ASPNETCORE_ENVIRONMENT\": \"Development\"' | Set-Content 'Properties\launchSettings.json'"
    echo Database persistence ENABLED
    goto end
) else if "%choice%"=="2" (
    powershell -Command "(Get-Content 'Properties\launchSettings.json') -replace '\"ASPNETCORE_ENVIRONMENT\": \"Development\"', '\"ASPNETCORE_ENVIRONMENT\": \"Testing\"' | Set-Content 'Properties\launchSettings.json'"
    echo Database persistence DISABLED
    goto end
) else if "%choice%"=="0" (
    echo Exiting...
    goto end
) else (
    echo.
    echo Invalid choice! Please enter 0, 1, or 2.
    timeout /t 2 /nobreak >nul
    cls
    goto menu
)

:end
pause