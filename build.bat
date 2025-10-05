@echo off
setlocal

set SOLUTION=LEI-SEM5-PI-2025-26-3DF-04.sln
set CONFIG=Release

echo Building %SOLUTION% (%CONFIG% configuration)

dotnet clean "%SOLUTION%"
if %ERRORLEVEL% neq 0 (
    echo Clean failed
    exit /b 1
)

dotnet restore "%SOLUTION%"
if %ERRORLEVEL% neq 0 (
    echo Restore failed
    exit /b 1
)

dotnet build "%SOLUTION%" --configuration %CONFIG% --no-restore
if %ERRORLEVEL% neq 0 (
    echo Build failed
    exit /b 1
)

echo Build successful.
pause
endlocal
