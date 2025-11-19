# Network Security Test Script for US2
# Tests DEI network access restriction, geo-blocking, and HTTPS functionality

$VM_IP = "10.9.10.33"
$VM_USER = "deploy"
$SSH_KEY = "github_key"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Testing Network Security - US2" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test 1: Health Check HTTP
Write-Host "Test 1: Health Check HTTP..." -ForegroundColor Yellow
try {
    $response = curl.exe -s -w "\nStatus: %{http_code}" http://$VM_IP/health
    $status = ($response -split "Status: ")[-1]
    $body = ($response -split "Status: ")[0].Trim()
    
    if ($status -eq "200" -and $body -eq "OK") {
        Write-Host "✅ Status: $status - $body" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Status: $status - $body" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 2: Health Check HTTPS
Write-Host "`nTest 2: Health Check HTTPS..." -ForegroundColor Yellow
try {
    $response = curl.exe -k -s -w "\nStatus: %{http_code}" https://$VM_IP/health
    $status = ($response -split "Status: ")[-1]
    $body = ($response -split "Status: ")[0].Trim()
    
    if ($status -eq "200" -and $body -eq "OK") {
        Write-Host "✅ Status: $status - $body" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Status: $status - $body" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 3: API via HTTP (expect 307 redirect)
Write-Host "`nTest 3: API via HTTP (with redirect)..." -ForegroundColor Yellow
try {
    $response = curl.exe -s -w "\nStatus: %{http_code}" http://$VM_IP/api/values
    $status = ($response -split "Status: ")[-1]
    
    if ($status -eq "307") {
        Write-Host "✅ Status: $status - This is expected (307 redirect to HTTPS)" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Status: $status - Expected 307 redirect" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 4: API via HTTPS (CRITICAL TEST - should return data)
Write-Host "`nTest 4: API via HTTPS (CRITICAL TEST)..." -ForegroundColor Yellow
try {
    $response = curl.exe -k -s -w "\nStatus: %{http_code}" https://$VM_IP/api/values
    $status = ($response -split "Status: ")[-1]
    $body = ($response -split "Status: ")[0].Trim()
    
    if ($status -eq "200" -and $body -match '\["value1","value2"\]') {
        Write-Host "✅ Status: $status - Data received: $body" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Status: $status - Body: $body" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 5: Geo-blocking - Simulate blocked IP
Write-Host "`nTest 5: Simulate blocked IP..." -ForegroundColor Yellow
Write-Host "Running on VM (simulating external IP)..." -ForegroundColor Gray
try {
    $sshCommand = "curl -s -w '\nStatus: %{http_code}' -H 'X-Real-IP: 1.2.3.4' http://localhost/api/values"
    $result = ssh -i $SSH_KEY "$VM_USER@$VM_IP" $sshCommand 2>&1
    
    if ($result -match "403") {
        Write-Host "✅ Status: 403 - Blocked correctly!" -ForegroundColor Green
    } elseif ($result -match "Access denied") {
        Write-Host "✅ Blocked with message: Access denied" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Status: $result - Expected 403" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Tests Completed!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Summary:" -ForegroundColor White
Write-Host "- Health checks should return 200 OK" -ForegroundColor Gray
Write-Host "- HTTP API returns 307 (redirect to HTTPS)" -ForegroundColor Gray
Write-Host "- HTTPS API should return 200 with data" -ForegroundColor Gray
Write-Host "- Blocked IPs should return 403`n" -ForegroundColor Gray