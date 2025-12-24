# ===============================================
# Stop All Services Script
# Para todos os componentes do sistema
# ===============================================

Write-Host "Stopping all services..." -ForegroundColor Red
Write-Host ""

$ports = @{
    "5000" = ".NET Backend"
    "5100" = "OEM Backend"
    "8080" = "Prolog Server"
    "3000" = "Frontend SPA"
}

foreach ($port in $ports.Keys) {
    Write-Host "Checking port $port ($($ports[$port]))..." -ForegroundColor Yellow
    
    $connections = netstat -ano | Select-String ":$port " | Select-String "LISTENING"
    
    foreach ($connection in $connections) {
        if ($connection -match '\s+(\d+)$') {
            $pid = $matches[1]
            $serviceName = $ports[$port]
            
            try {
                $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
                if ($process) {
                    Write-Host "  Stopping $serviceName (PID: $pid)..." -ForegroundColor Cyan
                    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                    Write-Host "  Stopped!" -ForegroundColor Green
                }
            } catch {
                Write-Host "  Could not stop process" -ForegroundColor Gray
            }
        }
    }
}

Write-Host ""
Write-Host "All services stopped!" -ForegroundColor Green
Write-Host ""
