# Test Compare Endpoint
$baseUrl = "http://localhost:8080"

Write-Host "`n=== Testing Compare All Heuristics ===" -ForegroundColor Cyan

$body = @{
    vessels = @(
        @{ vesselId = "va"; arrivalTime = "2025-01-01T06:00:00Z"; operationDurationHours = 26 }
        @{ vesselId = "vb"; arrivalTime = "2025-01-01T23:00:00Z"; operationDurationHours = 16 }
        @{ vesselId = "vc"; arrivalTime = "2025-01-01T08:00:00Z"; operationDurationHours = 17 }
        @{ vesselId = "vd"; arrivalTime = "2025-01-02T03:00:00Z"; operationDurationHours = 8 }
        @{ vesselId = "ve"; arrivalTime = "2025-01-02T12:00:00Z"; operationDurationHours = 12 }
    )
} | ConvertTo-Json

Write-Host "`nCalling compare endpoint..." -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/compare" -Method Post -ContentType "application/json" -Body $body

Write-Host "`nResponse:" -ForegroundColor Green
$response | ConvertTo-Json -Depth 10

Write-Host "`n=== Results Summary ===" -ForegroundColor Cyan
foreach ($result in $response.results) {
    Write-Host "$($result.name): Delay=$($result.delay)h, Time=$($result.time)ms" -ForegroundColor White
}
