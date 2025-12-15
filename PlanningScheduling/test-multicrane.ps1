# Test multi-crane endpoint
$body = @{
    vessels = @(
        @{
            vesselId = "V1"
            arrivalTime = "2025-11-23T00:00:00Z"
            desiredDepartureTime = "2025-11-23T25:00:00Z"
            operationDurationHours = 20
        },
        @{
            vesselId = "V2"
            arrivalTime = "2025-11-23T10:00:00Z"
            desiredDepartureTime = "2025-11-23T33:00:00Z"
            operationDurationHours = 18
        }
    )
} | ConvertTo-Json -Depth 10

Write-Host "Testing /api/scheduling/multi-crane endpoint..."
Write-Host "Request body:"
Write-Host $body

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/scheduling/multi-crane" `
        -Method Post `
        -Body $body `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "`n✅ SUCCESS!" -ForegroundColor Green
    Write-Host ($response | ConvertTo-Json -Depth 10)
}
catch {
    Write-Host "`n❌ FAILED!" -ForegroundColor Red
    Write-Host "Status: $($_.Exception.Response.StatusCode.value__)"
    Write-Host "Error: $($_.Exception.Message)"
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response body:"
        Write-Host $responseBody
    }
}
