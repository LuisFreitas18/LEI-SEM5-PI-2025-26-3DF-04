# Simple test for Prolog API
$baseUrl = "http://localhost:8080"

Write-Host "`n=== Testing Prolog Server ===" -ForegroundColor Cyan

# Test EAT
$body = @{
    vessels = @(
        @{ vesselId = "va"; arrivalTime = "2025-01-01T06:00:00Z"; operationDurationHours = 26 }
        @{ vesselId = "vb"; arrivalTime = "2025-01-01T23:00:00Z"; operationDurationHours = 16 }
        @{ vesselId = "vc"; arrivalTime = "2025-01-01T08:00:00Z"; operationDurationHours = 17 }
    )
} | ConvertTo-Json

Write-Host "`nCalling EAT heuristic..." -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/eat" -Method Post -ContentType "application/json" -Body $body

Write-Host "`nResponse:" -ForegroundColor Green
$response | ConvertTo-Json -Depth 10
