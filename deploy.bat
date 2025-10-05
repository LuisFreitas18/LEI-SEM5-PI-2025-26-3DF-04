@echo off
set SOLUTION=LEI-SEM5-PI-2025-26-3DF-04.sln
set CONFIG=Release
set PUBLISH_DIR=publish
set APP_NAME=PortManagementApp
set RESOURCE_GROUP=YourResourceGroupName

dotnet restore %SOLUTION%
dotnet build %SOLUTION% -c %CONFIG%
dotnet publish %SOLUTION% -c %CONFIG% -o %PUBLISH_DIR%

az webapp deploy --resource-group %RESOURCE_GROUP% --name %APP_NAME% --src-path "%PUBLISH_DIR%" --type zip

echo Deployment completed.
pause