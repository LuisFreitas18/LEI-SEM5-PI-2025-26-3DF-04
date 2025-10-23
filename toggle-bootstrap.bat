@echo off

:menu
echo.
echo Port Management - Toggle Database Seeding
echo.
echo 1) Enable seeding (true)
echo 2) Disable seeding (false)
echo 0) Exit
echo.
set /p choice="Choose (0-2): "

if "%choice%"=="1" (
    powershell -Command "(Get-Content 'Properties\launchSettings.json') -replace '\"SEED_DATABASE\": \"false\"', '\"SEED_DATABASE\": \"true\"' | Set-Content 'Properties\launchSettings.json'"
    echo Database seeding ENABLED
    goto end
) else if "%choice%"=="2" (
    powershell -Command "(Get-Content 'Properties\launchSettings.json') -replace '\"SEED_DATABASE\": \"true\"', '\"SEED_DATABASE\": \"false\"' | Set-Content 'Properties\launchSettings.json'"
    echo Database seeding DISABLED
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