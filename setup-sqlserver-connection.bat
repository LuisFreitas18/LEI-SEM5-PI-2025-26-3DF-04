@echo off

echo Setting up remote SQL Server connection...
echo.

set /p server_ip="Enter SQL Server IP address: "
set /p db_name="Enter database name [PortManagementDB]: "
if "%db_name%"=="" set db_name=PortManagementDB

set /p username="Enter SQL username [portuser]: "
if "%username%"=="" set username=portuser

set /p password="Enter SQL password: "

echo.
echo Updating appsettings.json...
echo Updating appsettings.Development.json...

set "connection_string=Server=%server_ip%,1433;Database=%db_name%;User Id=%username%;Password=%password%;TrustServerCertificate=true;MultipleActiveResultSets=true;"

powershell -Command "$json = Get-Content 'appsettings.json' | ConvertFrom-Json; $json.ConnectionStrings.DefaultConnection = '%connection_string%'; $json | ConvertTo-Json -Depth 10 | Set-Content 'appsettings.json'"
powershell -Command "$json = Get-Content 'appsettings.Development.json' | ConvertFrom-Json; $json.ConnectionStrings.DefaultConnection = '%connection_string%'; $json | ConvertTo-Json -Depth 10 | Set-Content 'appsettings.Development.json'"

echo Configuration updated!
echo.
echo Testing connection...
powershell -Command "try { $conn = New-Object System.Data.SqlClient.SqlConnection('%connection_string%'); $conn.Open(); Write-Host 'Connection successful!' -ForegroundColor Green; $conn.Close() } catch { Write-Host 'Connection failed' -ForegroundColor Red }"

echo.
echo Running migrations...
dotnet ef database update

pause