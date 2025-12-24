# ===============================================
# Start All Services Script
# Inicia todos os componentes do sistema
# ===============================================

Write-Host "Starting all services..." -ForegroundColor Cyan
Write-Host ""

$rootPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# ===============================================
# 1. Backend .NET Core (Port 5000)
# ===============================================
Write-Host "[1/4] Starting .NET Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootPath'; dotnet run --project DDDNetCore.csproj"
Start-Sleep -Seconds 3

# ===============================================
# 2. OEM Backend Node.js (Port 5100)
# ===============================================
Write-Host "[2/4] Starting OEM Backend (Node.js)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootPath\OEM_module_backend'; npm start"
Start-Sleep -Seconds 3

# ===============================================
# 3. Prolog Server (Port 8080)
# ===============================================
Write-Host "[3/4] Starting Prolog Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootPath\PlanningScheduling\prolog'; .\start_server.bat"
Start-Sleep -Seconds 2

# ===============================================
# 4. Frontend SPA (Port 3000)
# ===============================================
Write-Host "[4/4] Starting Frontend (React SPA)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootPath\spa'; npm run dev"
Start-Sleep -Seconds 2

# ===============================================
# Mostrar resumo
# ===============================================
Write-Host ""
Write-Host "All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Services Running:" -ForegroundColor White
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "  .NET Backend:    http://localhost:5000" -ForegroundColor Yellow
Write-Host "  OEM Backend:     http://localhost:5100" -ForegroundColor Yellow
Write-Host "  Prolog Server:   http://localhost:8080" -ForegroundColor Yellow
Write-Host "  Frontend SPA:    http://localhost:3000" -ForegroundColor Yellow
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tips:" -ForegroundColor Cyan
Write-Host "  - Each service runs in a separate window" -ForegroundColor Gray
Write-Host "  - Run 'stop-all.bat' to stop all services" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to close this window..." -ForegroundColor Green
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
