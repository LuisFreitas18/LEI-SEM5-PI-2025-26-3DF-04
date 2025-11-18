# Test Script for US2 - Network Security
# Tests the Port Management API via Nginx HTTP and HTTPS

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Testing Network Security - US2" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$vmIP = "10.9.10.33"

# Test 1: Health Check HTTP
Write-Host "Test 1: Health Check HTTP..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://$vmIP/health" -UseBasicParsing -TimeoutSec 10
    Write-Host "✅ Status: $($response.StatusCode) - $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Health Check HTTPS
Write-Host "`nTest 2: Health Check HTTPS..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "https://$vmIP/health" -UseBasicParsing -SkipCertificateCheck -TimeoutSec 10
    Write-Host "✅ Status: $($response.StatusCode) - $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: API via HTTP (will redirect to HTTPS)
Write-Host "`nTest 3: API via HTTP (with redirect)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://$vmIP/api/values" -UseBasicParsing -MaximumRedirection 5 -TimeoutSec 10
    Write-Host "✅ Status: $($response.StatusCode) - Content: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Status: $($_.Exception.Response.StatusCode) - This is expected (307 redirect)" -ForegroundColor Yellow
}

# Test 4: API via HTTPS (THIS IS THE IMPORTANT ONE!)
Write-Host "`nTest 4: API via HTTPS (CRITICAL TEST)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "https://$vmIP/api/values" -UseBasicParsing -SkipCertificateCheck -TimeoutSec 10
    Write-Host "✅ Status: $($response.StatusCode) - Content: $($response.Content)" -ForegroundColor Green
    Write-Host "🎉 SUCCESS! HTTPS via Nginx is now working!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
}

# Test 5: Simulate blocked IP (using SSH)
Write-Host "`nTest 5: Simulate blocked IP..." -ForegroundColor Yellow
Write-Host "Running on VM (simulating external IP)..." -ForegroundColor Gray
try {
    $result = ssh -i github_key deploy@10.9.10.33 "curl -s -o /dev/null -w '%{http_code}' -H 'X-Real-IP: 1.2.3.4' http://localhost/api/values"
    if ($result -eq "403") {
        Write-Host "✅ Status: 403 - Blocked correctly!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Status: $result - Expected 403" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed to run test on VM: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Tests Completed!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Summary:" -ForegroundColor White
Write-Host "- Health checks should return 200 OK" -ForegroundColor Gray
Write-Host "- HTTP API returns 307 (redirect to HTTPS)" -ForegroundColor Gray
Write-Host "- HTTPS API should return 200 with data" -ForegroundColor Gray
Write-Host "- Blocked IPs should return 403" -ForegroundColor Gray
Write-Host "`n"
