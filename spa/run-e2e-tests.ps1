#!/usr/bin/env pwsh
# Script to run Cypress E2E tests with a couple of safety checks

Write-Host "========================================"
Write-Host "  E2E Tests (Cypress)"
Write-Host "========================================"
Write-Host ""

# Cypress fails if Electron is forced to run as Node
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue

# Ensure we are inside spa/
if (-not (Test-Path "package.json")) {
    Write-Host "Error: package.json not found. Run this script from the spa/ folder." -ForegroundColor Red
    exit 1
}

# Check dev server
Write-Host "Checking if the dev server is running on http://localhost:3000 ..."
$serverRunning = $false
try {
    Invoke-WebRequest -Uri "http://localhost:3000" -Method Head -TimeoutSec 2 -ErrorAction Stop | Out-Null
    $serverRunning = $true
} catch {
    $serverRunning = $false
}

if (-not $serverRunning) {
    Write-Host ""
    Write-Host "Warning: dev server not detected." -ForegroundColor Yellow
    Write-Host "Start it in another terminal with: cd spa && npm run dev" -ForegroundColor Yellow
    Write-Host "Expected address: http://localhost:3000" -ForegroundColor Yellow
    Write-Host ""

    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -notin @("y", "Y")) {
        Write-Host "Aborting." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "Dev server detected at http://localhost:3000" -ForegroundColor Green
}

Write-Host ""
Write-Host "Select mode:"
Write-Host "  [1] Interactive (Cypress UI)"
Write-Host "  [2] Headless"
Write-Host "  [3] Headless with video"
Write-Host ""
$choice = Read-Host "Option (1-3)"
Write-Host ""

switch ($choice) {
    "1" { Write-Host "Opening Cypress UI..." -ForegroundColor Green; npm run cypress }
    "2" { Write-Host "Running Cypress headless..." -ForegroundColor Green; npm run e2e:headless }
    "3" { Write-Host "Running Cypress headless with video..." -ForegroundColor Green; npx cypress run --config video=true }
    default { Write-Host "Invalid option." -ForegroundColor Red; exit 1 }
}

$exitCode = $LASTEXITCODE

Write-Host ""
if ($exitCode -eq 0) {
    Write-Host "E2E tests finished successfully." -ForegroundColor Green
} else {
    Write-Host "Some E2E tests failed." -ForegroundColor Red
}

exit $exitCode
