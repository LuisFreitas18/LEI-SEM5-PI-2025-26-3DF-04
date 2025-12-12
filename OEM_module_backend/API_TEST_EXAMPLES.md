# US 4.1.10 - API Test Examples

This file contains example curl commands to test the Vessel Visit Execution API endpoints.

## Prerequisites

1. Start the OEM backend server:
```bash
cd OEM_module_backend
npm run dev
```

2. Server should be running on http://localhost:5100

---

## Test Scenarios

### 1. Get All Vessel Visit Executions

```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions
```

**Expected Response**: Array with 3 sample executions (MSC Gülsün, COSCO Shipping Universe, Ever Given)

---

### 2. Search by Period (US 4.1.10)

#### Get executions in December 2025
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

#### Get executions in first week of December
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?startDate=2025-12-01T00:00:00Z&endDate=2025-12-07T23:59:59Z"
```

**Expected**: Returns executions within the date range

---

### 3. Search by Vessel (US 4.1.10)

#### Search for MSC vessels
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName=MSC"
```

#### Search for COSCO vessels
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName=COSCO"
```

#### Search for Ever vessels
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName=Ever"
```

**Expected**: Returns executions matching the vessel name (partial match)

---

### 4. Combined Search (US 4.1.10)

#### Search COSCO vessels in December
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName=COSCO&startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

#### Search completed executions in December
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?status=Completed&startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

#### Search MSC vessels that are completed
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName=MSC&status=Completed"
```

**Expected**: Returns executions matching all specified filters

---

### 5. Get Execution by ID

First, get all executions to find an ID:
```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions
```

Then use one of the IDs:
```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions/{id}
```
Replace `{id}` with actual UUID from the response

**Expected**: Returns single execution with full details

---

### 6. Get Execution by Vessel Visit ID

```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions/by-vessel-visit/VV-001
```

```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions/by-vessel-visit/VV-002
```

**Expected**: Returns execution for the specified vessel visit

---

### 7. Get Performance Statistics (US 4.1.10)

#### Overall statistics
```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions/statistics
```

**Expected Response Example:**
```json
{
  "totalExecutions": 3,
  "completedExecutions": 2,
  "averageEfficiency": 88.5,
  "averageDelay": 30,
  "totalIncidents": 2
}
```

#### Period-specific statistics
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions/statistics?startDate=2025-12-01T00:00:00Z&endDate=2025-12-10T23:59:59Z"
```

#### Vessel-specific statistics
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions/statistics?vesselName=MSC"
```

---

### 8. Create New Vessel Visit Execution

```bash
curl -X POST http://localhost:5100/api/vessel-visit-executions \
  -H "Content-Type: application/json" \
  -d '{
    "vesselVisitId": "VV-004",
    "operationPlanId": "OP-004",
    "vesselName": "Ever Forward",
    "actualArrival": "2025-12-15T10:00:00Z",
    "status": "Pending"
  }'
```

**Expected**: Returns created execution with generated ID

---

### 9. Update Vessel Visit Execution

First create or get an execution ID, then:

```bash
curl -X PUT http://localhost:5100/api/vessel-visit-executions/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "status": "InProgress",
    "actualArrival": "2025-12-15T10:15:00Z"
  }'
```

---

### 10. Start Execution

```bash
curl -X POST http://localhost:5100/api/vessel-visit-executions/{id}/start \
  -H "Content-Type: application/json" \
  -d '{
    "arrivalTime": "2025-12-15T10:00:00Z"
  }'
```

**Expected**: Status changes to "InProgress", actualArrival is set

---

### 11. Complete Execution

```bash
curl -X POST http://localhost:5100/api/vessel-visit-executions/{id}/complete \
  -H "Content-Type: application/json" \
  -d '{
    "departureTime": "2025-12-15T18:00:00Z"
  }'
```

**Expected**: Status changes to "Completed", actualDeparture is set, totalDuration calculated

---

### 12. Mark as Delayed

```bash
curl -X POST http://localhost:5100/api/vessel-visit-executions/{id}/delay
```

**Expected**: Status changes to "Delayed"

---

### 13. Cancel Execution

```bash
curl -X POST http://localhost:5100/api/vessel-visit-executions/{id}/cancel
```

**Expected**: Status changes to "Cancelled"

---

### 14. Delete Execution

```bash
curl -X DELETE http://localhost:5100/api/vessel-visit-executions/{id}
```

**Expected**: 204 No Content response, execution removed

---

## Testing with PowerShell (Windows)

If using PowerShell, replace curl with `Invoke-RestMethod`:

### GET request
```powershell
Invoke-RestMethod -Uri "http://localhost:5100/api/vessel-visit-executions" -Method GET
```

### POST request
```powershell
$body = @{
    vesselVisitId = "VV-004"
    operationPlanId = "OP-004"
    vesselName = "Ever Forward"
    actualArrival = "2025-12-15T10:00:00Z"
    status = "Pending"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5100/api/vessel-visit-executions" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

## Testing with Swagger UI

1. Open http://localhost:5100/docs
2. Navigate to "vessel-visit-executions" section
3. Try out endpoints interactively with the built-in UI

---

## Sample Data Available

The system is pre-loaded with 3 sample executions:

### 1. MSC Gülsün (VV-001)
- Status: Completed
- Date: 2025-12-01
- Operations: Loading (120 containers), Unloading (80 containers)
- No incidents
- Efficiency: 92%

### 2. COSCO Shipping Universe (VV-002)
- Status: InProgress
- Date: 2025-12-05
- Operations: Unloading (150 containers)
- Incidents: 1 (Crane malfunction - Medium severity)

### 3. Ever Given (VV-003)
- Status: Completed
- Date: 2025-12-10
- Operations: Loading (200 containers), Unloading (180 containers)
- Incidents: 1 (Weather delay - High severity)
- Efficiency: 85%

---

## Validation Examples

### Invalid Date Range
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?startDate=2025-12-31T00:00:00Z&endDate=2025-12-01T00:00:00Z"
```
**Expected**: 400 Bad Request - "Start date must be before or equal to end date"

### Empty Vessel Name
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName="
```
**Expected**: Returns all executions (empty filter ignored)

### Non-existent ID
```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions/00000000-0000-0000-0000-000000000000
```
**Expected**: 404 Not Found

---

## Performance Analysis Workflow

1. **Get all executions in a period**
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

2. **Get statistics for the same period**
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions/statistics?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

3. **Filter by completed only**
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?status=Completed&startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

4. **Analyze specific vessel performance**
```bash
curl -X GET "http://localhost:5100/api/vessel-visit-executions?vesselName=MSC"
curl -X GET "http://localhost:5100/api/vessel-visit-executions/statistics?vesselName=MSC"
```

---

## Tips

1. **Use jq for pretty JSON output** (if available):
```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions | jq
```

2. **Save response to file**:
```bash
curl -X GET http://localhost:5100/api/vessel-visit-executions > executions.json
```

3. **Include response headers**:
```bash
curl -i -X GET http://localhost:5100/api/vessel-visit-executions
```

4. **Verbose output for debugging**:
```bash
curl -v -X GET http://localhost:5100/api/vessel-visit-executions
```
