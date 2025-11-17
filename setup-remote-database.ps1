# setup-remote-database.ps1
param(
    [Parameter(Mandatory=$true)]
    [string]$ServerIP,
    
    [Parameter(Mandatory=$true)]
    [string]$Port,
    
    [Parameter(Mandatory=$true)]
    [string]$AdminUser,
    
    [Parameter(Mandatory=$true)]
    [string]$AdminPassword
)

Write-Host "=== Remote SQL Server Database Setup ===" -ForegroundColor Cyan
Write-Host "Server: $ServerIP,$Port" -ForegroundColor Yellow
Write-Host "User: $AdminUser" -ForegroundColor Yellow
Write-Host ""

# Instalar SqlServer module se não existir
if (!(Get-Module -ListAvailable -Name SqlServer)) {
    Write-Host "Installing SqlServer PowerShell module..." -ForegroundColor Yellow
    Install-Module -Name SqlServer -Force -AllowClobber -Scope CurrentUser
}

Import-Module SqlServer

$masterConnectionString = "Server=$ServerIP,$Port;Database=master;User Id=$AdminUser;Password=$AdminPassword;TrustServerCertificate=true;Connection Timeout=30;"

try {
    Write-Host "1. Testing connection..." -ForegroundColor Yellow
    $testConnection = New-Object System.Data.SqlClient.SqlConnection($masterConnectionString)
    $testConnection.Open()
    Write-Host "   Connection successful!" -ForegroundColor Green
    $testConnection.Close()

    Write-Host ""
    Write-Host "2. Dropping existing database (if exists)..." -ForegroundColor Yellow
    
    $dropDbScript = @"
USE master;
GO

-- Kill all connections to the database
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'PortManagementDB')
BEGIN
    ALTER DATABASE PortManagementDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE PortManagementDB;
    PRINT 'Database PortManagementDB dropped successfully!';
END
ELSE
BEGIN
    PRINT 'Database PortManagementDB does not exist.';
END
GO
"@

    Invoke-Sqlcmd -ConnectionString $masterConnectionString -Query $dropDbScript -Verbose
    Write-Host "   Drop completed!" -ForegroundColor Green

    Write-Host ""
    Write-Host "3. Creating login, database, and user..." -ForegroundColor Yellow

    $setupScript = @"
USE master;
GO

-- 1. Criar login se não existir
IF NOT EXISTS (SELECT name FROM sys.server_principals WHERE name = 'portuser')
BEGIN
    CREATE LOGIN portuser WITH PASSWORD = 'Asist2526';
    PRINT 'Login portuser criado com sucesso!';
END
ELSE
BEGIN
    PRINT 'Login portuser já existe.';
END
GO

-- 2. Criar database se não existir
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'PortManagementDB')
BEGIN
    CREATE DATABASE PortManagementDB;
    PRINT 'Database PortManagementDB criada!';
END
ELSE
BEGIN
    PRINT 'Database PortManagementDB já existe.';
END
GO

-- 3. Mudar para a database
USE PortManagementDB;
GO

-- 4. Criar user na database se não existir
IF NOT EXISTS (SELECT name FROM sys.database_principals WHERE name = 'portuser')
BEGIN
    CREATE USER portuser FOR LOGIN portuser;
    PRINT 'User portuser criado na database!';
END
ELSE
BEGIN
    PRINT 'User portuser já existe na database.';
END
GO

-- 5. Dar permissões de db_owner
ALTER ROLE db_owner ADD MEMBER portuser;
PRINT 'Permissões db_owner concedidas ao portuser!';
GO

-- 6. Verificar se tudo funcionou
SELECT 
    dp.name AS UserName,
    r.name AS RoleName
FROM sys.database_role_members rm
JOIN sys.database_principals dp ON rm.member_principal_id = dp.principal_id
JOIN sys.database_principals r ON rm.role_principal_id = r.principal_id
WHERE dp.name = 'portuser';
GO
"@

    Invoke-Sqlcmd -ConnectionString $masterConnectionString -Query $setupScript -Verbose
    Write-Host "   Setup completed!" -ForegroundColor Green

    Write-Host ""
    Write-Host "4. Testing new connection with portuser..." -ForegroundColor Yellow
    $portUserConnectionString = "Server=$ServerIP,$Port;Database=PortManagementDB;User Id=portuser;Password=Asist2526;TrustServerCertificate=true;"
    
    $testQuery = "SELECT DB_NAME() as DatabaseName, USER_NAME() as CurrentUser, GETDATE() as CurrentTime"
    $result = Invoke-Sqlcmd -ConnectionString $portUserConnectionString -Query $testQuery
    
    Write-Host "   Connection test with portuser successful!" -ForegroundColor Green
    $result | Format-Table

    Write-Host ""
    Write-Host "=================================" -ForegroundColor Green
    Write-Host "Setup do usuário portuser completo!" -ForegroundColor Green
    Write-Host "Server: $ServerIP,$Port" -ForegroundColor Yellow
    Write-Host "Database: PortManagementDB" -ForegroundColor Yellow
    Write-Host "Username: portuser" -ForegroundColor Yellow
    Write-Host "Password: Asist2526" -ForegroundColor Yellow
    Write-Host "Permissões: db_owner" -ForegroundColor Yellow
    Write-Host "=================================" -ForegroundColor Green

} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting tips:" -ForegroundColor Yellow
    Write-Host "1. Check if server IP and port are correct" -ForegroundColor Gray
    Write-Host "2. Verify admin username and password" -ForegroundColor Gray
    Write-Host "3. Ensure firewall allows connection on port $Port" -ForegroundColor Gray
    Write-Host "4. Check if SQL Server accepts remote connections" -ForegroundColor Gray
    exit 1
}