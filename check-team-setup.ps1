# Team Setup Verification Script
# Run this to check if your local environment is properly configured

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Port Management - Setup Checker" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Check if we're in the right directory
Write-Host "[1/7] Checking current directory..." -ForegroundColor Yellow
if (Test-Path "DDDNetCore.csproj") {
    Write-Host "  ✅ Correct directory" -ForegroundColor Green
} else {
    Write-Host "  ❌ Run this script from project root!" -ForegroundColor Red
    $allGood = $false
}

# Check .NET installation
Write-Host "[2/7] Checking .NET installation..." -ForegroundColor Yellow
try {
    $dotnetVersion = dotnet --version
    Write-Host "  ✅ .NET installed: $dotnetVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ .NET not found!" -ForegroundColor Red
    $allGood = $false
}

# Check Node.js installation
Write-Host "[3/7] Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "  ✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Node.js not found!" -ForegroundColor Red
    $allGood = $false
}

# Check spa folder
Write-Host "[4/7] Checking frontend folder..." -ForegroundColor Yellow
if (Test-Path "spa\package.json") {
    Write-Host "  ✅ SPA folder exists" -ForegroundColor Green
} else {
    Write-Host "  ❌ spa folder missing!" -ForegroundColor Red
    $allGood = $false
}

# Check if .env exists in spa
Write-Host "[5/7] Checking frontend configuration..." -ForegroundColor Yellow
if (Test-Path "spa\.env") {
    Write-Host "  ✅ spa/.env file exists" -ForegroundColor Green
    
    # Read and validate .env content
    $envContent = Get-Content "spa\.env" -Raw
    if ($envContent -match "VITE_AUTH0_DOMAIN=.*auth0\.com") {
        Write-Host "  ✅ Auth0 Domain configured" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Auth0 Domain may not be configured correctly" -ForegroundColor Yellow
        Write-Host "     Check spa/.env for VITE_AUTH0_DOMAIN" -ForegroundColor Gray
    }
    
    if ($envContent -match "VITE_AUTH0_CLIENT_ID=.+") {
        Write-Host "  ✅ Auth0 Client ID configured" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Auth0 Client ID may not be configured" -ForegroundColor Yellow
        Write-Host "     Check spa/.env for VITE_AUTH0_CLIENT_ID" -ForegroundColor Gray
    }
} else {
    Write-Host "  ❌ spa/.env file NOT found!" -ForegroundColor Red
    Write-Host "     Run: cd spa; Copy-Item .env.example .env" -ForegroundColor Gray
    $allGood = $false
}

# Check backend configuration
Write-Host "[6/7] Checking backend configuration..." -ForegroundColor Yellow
if (Test-Path "appsettings.Development.json") {
    $appsettings = Get-Content "appsettings.Development.json" -Raw | ConvertFrom-Json
    $auth0Domain = $appsettings.Authentication.Auth0.Domain
    
    if ($auth0Domain -and $auth0Domain -ne "YOUR_AUTH0_DOMAIN.auth0.com") {
        Write-Host "  ✅ Backend Auth0 configured: $auth0Domain" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Backend Auth0 Domain is placeholder" -ForegroundColor Yellow
        Write-Host "     Update appsettings.Development.json or use User Secrets" -ForegroundColor Gray
    }
} else {
    Write-Host "  ❌ appsettings.Development.json missing!" -ForegroundColor Red
    $allGood = $false
}

# Check node_modules
Write-Host "[7/7] Checking frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "spa\node_modules") {
    Write-Host "  ✅ node_modules installed" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  node_modules not found" -ForegroundColor Yellow
    Write-Host "     Run: cd spa; npm install" -ForegroundColor Gray
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan

if ($allGood) {
    Write-Host "  ✅ ALL CHECKS PASSED!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Ready to start development:" -ForegroundColor White
    Write-Host "  Backend:  dotnet run" -ForegroundColor Gray
    Write-Host "  Frontend: cd spa; npm run dev" -ForegroundColor Gray
} else {
    Write-Host "  ⚠️  SOME CHECKS FAILED" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Fix the issues above, then run this script again." -ForegroundColor White
    Write-Host "Need help? Check TEAM_CONFIGURATION_TEMPLATE.md" -ForegroundColor Gray
}

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Pause so user can read the output
if ($PSVersionTable.PSVersion.Major -le 5) {
    pause
}
