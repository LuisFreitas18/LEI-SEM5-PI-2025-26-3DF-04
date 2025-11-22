# Test Prolog HTTP Server API
# PowerShell script to test Prolog native HTTP server

$baseUrl = "http://localhost:8080"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Prolog HTTP Server API Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "✓ Health check passed" -ForegroundColor Green
    Write-Host "  Status: $($response.status)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Health check failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 2: Info
Write-Host "Test 2: Get API Info" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/info" -Method Get
    Write-Host "✓ API info retrieved" -ForegroundColor Green
    Write-Host "  Algorithms count: $($response.algorithms.Count)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ API info failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Sample vessel data (using ISO 8601 datetime format)
$vesselData = @{
    vessels = @(
        @{ vesselId = "va"; arrivalTime = "2025-01-01T06:00:00Z"; operationDurationHours = 26 }
        @{ vesselId = "vb"; arrivalTime = "2025-01-01T23:00:00Z"; operationDurationHours = 16 }
        @{ vesselId = "vc"; arrivalTime = "2025-01-01T08:00:00Z"; operationDurationHours = 17 }
        @{ vesselId = "vd"; arrivalTime = "2025-01-02T03:00:00Z"; operationDurationHours = 8 }
        @{ vesselId = "ve"; arrivalTime = "2025-01-02T12:00:00Z"; operationDurationHours = 12 }
    )
} | ConvertTo-Json -Depth 10

$headers = @{
    "Content-Type" = "application/json"
}

# Test 3: Heuristic EAT
Write-Host "Test 3: Heuristic EAT - Earliest Arrival Time" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/eat" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ Heuristic EAT completed" -ForegroundColor Green
    Write-Host "  Algorithm: $($response.algorithm)" -ForegroundColor Gray
    Write-Host "  Total Delay: $($response.result.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTimeMs) ms" -ForegroundColor Gray
    Write-Host "  Vessels scheduled: $($response.result.assignments.Count)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Heuristic EAT failed: $_" -ForegroundColor Red
    Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 4: Heuristic SPT
Write-Host "Test 4: Heuristic SPT - Shortest Processing Time" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/spt" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ Heuristic SPT completed" -ForegroundColor Green
    Write-Host "  Algorithm: $($response.algorithm)" -ForegroundColor Gray
    Write-Host "  Total Delay: $($response.result.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTimeMs) ms" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Heuristic SPT failed: $_" -ForegroundColor Red
    Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 5: Compare All
Write-Host "Test 5: Compare All Heuristics" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/compare" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ Comparison completed" -ForegroundColor Green
    Write-Host "  Total Computation Time: $($response.totalComputationTimeMs) ms" -ForegroundColor Gray
    Write-Host "  Results:" -ForegroundColor Gray
    foreach ($result in $response.results) {
        Write-Host "    - $($result.name): $($result.delay) hours" -ForegroundColor Gray
    }
    Write-Host ""
} catch {
    Write-Host "✗ Comparison failed: $_" -ForegroundColor Red
    Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 6: Optimal Algorithm
Write-Host "Test 6: Optimal Algorithm - Branch and Bound" -ForegroundColor Yellow
Write-Host "  Note: This may take longer for large datasets..." -ForegroundColor Gray
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/optimal" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ Optimal algorithm completed" -ForegroundColor Green
    Write-Host "  Algorithm: $($response.algorithm)" -ForegroundColor Gray
    Write-Host "  Total Delay: $($response.result.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTimeMs) ms" -ForegroundColor Gray
    Write-Host "  Vessels scheduled: $($response.result.vesselsScheduled)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Optimal algorithm failed: $_" -ForegroundColor Red
    Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Test Suite Completed" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
