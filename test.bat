@echo off
setlocal

set SOLUTION=LEI-SEM5-PI-2025-26-3DF-04.sln
set CONFIG=Release
set VERBOSITY=detailed

echo Testing %SOLUTION% (%CONFIG% configuration)

REM Executar testes básicos
echo.
echo === Running Tests ===
dotnet test "%SOLUTION%" --configuration %CONFIG% --verbosity %VERBOSITY% --logger "console;verbosity=%VERBOSITY%" --logger trx
if %ERRORLEVEL% neq 0 (
    echo Tests failed
    exit /b 1
)

echo.
echo Tests completed successfully!

REM Perguntar se quer executar code coverage
echo.
set /p COVERAGE_CHOICE="Do you want to run tests with code coverage? (y/n): "

if /i "%COVERAGE_CHOICE%"=="y" (
    echo.
    echo === Running Tests with Code Coverage ===
    dotnet test "%SOLUTION%" --configuration %CONFIG% --collect:"XPlat Code Coverage" --results-directory ./TestResults
    if %ERRORLEVEL% neq 0 (
        echo Code coverage failed
        exit /b 1
    )
    echo.
    echo === Code Coverage Summary ===
    echo Code coverage completed successfully.
    echo Check ./TestResults folder for coverage reports.
    
    REM Perguntar se quer gerar relatório HTML
    echo.
    set /p HTML_CHOICE="Generate HTML coverage report? (y/n): "
    if /i "%HTML_CHOICE%"=="y" (
        echo.
        echo === Generating HTML Report ===
        where reportgenerator >nul 2>&1
        if %ERRORLEVEL% equ 0 (
            reportgenerator -reports:"TestResults/**/coverage.cobertura.xml" -targetdir:"TestResults/html" -reporttypes:Html
            echo HTML report generated in TestResults/html/index.html
            echo Opening report in browser...
            start TestResults/html/index.html
        ) else (
            echo reportgenerator not found. Install with:
            echo dotnet tool install -g dotnet-reportgenerator-globaltool
        )
    )
) else if /i "%COVERAGE_CHOICE%"=="n" (
    echo Code coverage skipped.
) else (
    echo Invalid choice. Code coverage skipped.
)

echo.
echo === Test Summary ===
echo All operations completed successfully.

pause
endlocal