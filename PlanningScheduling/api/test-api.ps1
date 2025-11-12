# Test Scheduling API - US 3.4.1
# PowerShell script to test all endpoints

$baseUrl = "http://localhost:5000"
$token = "YOUR_JWT_TOKEN_HERE"  # Replace with actual token

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Scheduling API Test Suite - US 3.4.1" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/health" -Method Get
    Write-Host "✓ Health check passed" -ForegroundColor Green
    Write-Host "  Status: $($response.status)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Health check failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 2: Sample Data
Write-Host "Test 2: Get Sample Data" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/sample-data" -Method Get
    Write-Host "✓ Sample data retrieved" -ForegroundColor Green
    Write-Host "  Vessels count: $($response.vessels.Count)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Sample data failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Sample vessel data
$vesselData = @{
    vessels = @(
        @{ vesselRef = "va"; arrivalTime = 6; departureTime = 63; unloadingTime = 10; loadingTime = 16 }
        @{ vesselRef = "vb"; arrivalTime = 23; departureTime = 50; unloadingTime = 9; loadingTime = 7 }
        @{ vesselRef = "vc"; arrivalTime = 8; departureTime = 40; unloadingTime = 5; loadingTime = 12 }
        @{ vesselRef = "vd"; arrivalTime = 27; departureTime = 40; unloadingTime = 0; loadingTime = 8 }
        @{ vesselRef = "ve"; arrivalTime = 36; departureTime = 70; unloadingTime = 12; loadingTime = 0 }
    )
} | ConvertTo-Json -Depth 10

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

# Test 3: Optimal Scheduling
Write-Host "Test 3: Optimal Scheduling" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/optimal" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ Optimal scheduling completed" -ForegroundColor Green
    Write-Host "  Algorithm: $($response.algorithm)" -ForegroundColor Gray
    Write-Host "  Total Delay: $($response.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTime) seconds" -ForegroundColor Gray
    Write-Host "  Schedule: $($response.schedule.Count) vessels" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Optimal scheduling failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 4: Heuristic - EAT
Write-Host "Test 4: Heuristic - EAT (Early Arrival Time)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/eat" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ EAT heuristic completed" -ForegroundColor Green
    Write-Host "  Total Delay: $($response.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTime) seconds" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ EAT heuristic failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 5: Heuristic - EDT
Write-Host "Test 5: Heuristic - EDT (Early Departure Time)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/edt" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ EDT heuristic completed" -ForegroundColor Green
    Write-Host "  Total Delay: $($response.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTime) seconds" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ EDT heuristic failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 6: Heuristic - SPT
Write-Host "Test 6: Heuristic - SPT (Shortest Processing Time)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/spt" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ SPT heuristic completed" -ForegroundColor Green
    Write-Host "  Total Delay: $($response.totalDelay) hours" -ForegroundColor Gray
    Write-Host "  Computation Time: $($response.computationTime) seconds" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ SPT heuristic failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 7: Compare All Heuristics
Write-Host "Test 7: Compare All Heuristics" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/compare" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✓ Comparison completed" -ForegroundColor Green
    Write-Host "  Best Heuristic: $($response.bestHeuristic)" -ForegroundColor Gray
    Write-Host "  Best Delay: $($response.bestDelay) hours" -ForegroundColor Gray
    Write-Host "  Results:" -ForegroundColor Gray
    
    foreach ($result in $response.results) {
        Write-Host "    - $($result.name): $($result.delay) hours ($($result.time)s)" -ForegroundColor Gray
    }
    Write-Host ""
} catch {
    Write-Host "✗ Comparison failed: $_" -ForegroundColor Red
    Write-Host ""
}

# Test 8: Invalid Heuristic (should fail)
Write-Host "Test 8: Invalid Heuristic (Expected to fail)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/scheduling/heuristic/invalid" `
        -Method Post `
        -Headers $headers `
        -Body $vesselData
    
    Write-Host "✗ Test failed - should have returned error" -ForegroundColor Red
    Write-Host ""
} catch {
    Write-Host "✓ Correctly returned error for invalid heuristic" -ForegroundColor Green
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Test Suite Completed" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
