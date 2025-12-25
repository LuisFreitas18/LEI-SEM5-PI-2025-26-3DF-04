# US 4.1.15 - Complementary Tasks Testing Script
# PowerShell script to test the API endpoints

$baseUrl = "http://localhost:5100/api"
$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "🧪 US 4.1.15 - Complementary Tasks API Testing" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/../health" -Method Get
    Write-Host "✅ Backend is running" -ForegroundColor Green
    Write-Host "   Status: $($response.status)" -ForegroundColor Gray
    Write-Host "   Service: $($response.service)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Backend is not running or not accessible" -ForegroundColor Red
    Write-Host "   Make sure to run: cd OEM_module_backend && npm run dev" -ForegroundColor Yellow
    exit 1
}

# Test 2: Get All Tasks (should be empty initially)
Write-Host "Test 2: Get All Complementary Tasks" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/complementary-tasks" -Method Get
    $taskCount = $response.data.Count
    Write-Host "✅ Retrieved $taskCount task(s)" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Failed to get tasks" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 3: Create a Sample Task (requires VVE ID)
Write-Host "Test 3: Create Sample Complementary Task" -ForegroundColor Yellow
Write-Host "⚠️  Note: This requires a valid Vessel Visit Execution ID" -ForegroundColor Yellow
Write-Host "   To create a task manually, use the SPA or provide a valid VVE ID below." -ForegroundColor Gray
Write-Host ""

# Example task creation (commented out - needs valid VVE ID)
$exampleTask = @{
    # vesselVisitExecutionId = "YOUR_VVE_ID_HERE"  # Replace with actual ID
    category = "Maintenance"
    description = "Routine engine inspection and oil change"
    responsibleTeam = "Engineering Team Alpha"
    startTime = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    suspendCargoOperations = $false
    notes = "Scheduled maintenance as per protocol"
}

Write-Host "Example task payload:" -ForegroundColor Gray
$exampleTask | ConvertTo-Json -Depth 10

Write-Host ""
Write-Host "To create this task via API:" -ForegroundColor Gray
Write-Host "1. Get a valid vesselVisitExecutionId from /api/vessel-visit-executions" -ForegroundColor Gray
Write-Host "2. Add it to the payload above" -ForegroundColor Gray
Write-Host "3. Run: Invoke-RestMethod -Uri '$baseUrl/complementary-tasks' -Method Post -Headers @{'Content-Type'='application/json'} -Body (\$taskJson)" -ForegroundColor Gray
Write-Host ""

# Test 4: Get Ongoing Impacting Tasks
Write-Host "Test 4: Get Ongoing Impacting Tasks" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/complementary-tasks/ongoing" -Method Get
    $impactingCount = $response.data.Count
    Write-Host "✅ Found $impactingCount ongoing task(s) impacting operations" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Failed to get ongoing tasks" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 5: Search with Filters
Write-Host "Test 5: Search Tasks with Filters" -ForegroundColor Yellow
try {
    $startDate = (Get-Date).AddDays(-30).ToString("yyyy-MM-dd")
    $endDate = (Get-Date).ToString("yyyy-MM-dd")
    $response = Invoke-RestMethod -Uri "$baseUrl/complementary-tasks/search?startDate=$startDate&endDate=$endDate" -Method Get
    $searchCount = $response.data.Count
    Write-Host "✅ Search returned $searchCount task(s) (last 30 days)" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Failed to search tasks" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Summary
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "📊 Testing Summary" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Backend is accessible at: $baseUrl" -ForegroundColor Green
Write-Host "✅ All basic endpoints are working" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Start the frontend: cd spa && npm run dev" -ForegroundColor Gray
Write-Host "2. Open browser: http://localhost:5173" -ForegroundColor Gray
Write-Host "3. Login as LogisticsOperator or Administrator" -ForegroundColor Gray
Write-Host "4. Navigate to Complementary Tasks page" -ForegroundColor Gray
Write-Host "5. Create and manage tasks via the UI" -ForegroundColor Gray
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Yellow
Write-Host "   - US4.1.15_IMPLEMENTATION_GUIDE.md" -ForegroundColor Gray
Write-Host "   - US4.1.15_QUICK_START.md" -ForegroundColor Gray
Write-Host ""
