@echo off

:menu
echo.
echo JWT Authorization Management - Toggle JWT Authorization
echo.
echo 1) Enable JWT Authorization (false) - require authentication
echo 2) Disable JWT Authorization (true) - bypass authentication (intended for Development)
echo 0) Exit
echo.
set /p choice="Choose (0-2): "

if "%choice%"=="1" (
    powershell -Command "(Get-Content '.env') -replace 'DISABLE_AUTHORIZATION_JWT=true', 'DISABLE_AUTHORIZATION_JWT=false' | Set-Content '.env'"
    echo JWT Authorization ENABLED
    goto end
) else if "%choice%"=="2" (
    powershell -Command "(Get-Content '.env') -replace 'DISABLE_AUTHORIZATION_JWT=false', 'DISABLE_AUTHORIZATION_JWT=true' | Set-Content '.env'"
    echo JWT Authorization DISABLED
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