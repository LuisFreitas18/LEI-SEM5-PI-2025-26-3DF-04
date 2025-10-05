@echo off
setlocal

set SOLUTION=LEI-SEM5-PI-2025-26-3DF-04.sln
set CONFIG=Release
set VERBOSITY=normal

echo Testing %SOLUTION% (%CONFIG% configuration)

dotnet test "%SOLUTION%" --configuration %CONFIG% --verbosity %VERBOSITY%
if %ERRORLEVEL% neq 0 (
    echo Tests failed
    exit /b 1
)

echo Tests completed successfully.
pause
endlocal