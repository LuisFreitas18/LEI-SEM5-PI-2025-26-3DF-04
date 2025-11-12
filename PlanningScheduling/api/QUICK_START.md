# 🚀 Quick Start - Scheduling API

## Prerequisites
1. **SWI-Prolog** installed and in PATH
2. **.NET 8.0** SDK
3. Running API server: `dotnet run`

## Test the API (3 steps)

### 1️⃣ Health Check (no auth required)
```powershell
curl http://localhost:5000/api/scheduling/health
```

### 2️⃣ Get Sample Data
```powershell
curl http://localhost:5000/api/scheduling/sample-data
```

### 3️⃣ Run Optimal Scheduling

**Option A: PowerShell Script**
```powershell
cd PlanningScheduling\api
.\test-api.ps1
```

**Option B: Manual cURL** (requires JWT token)
```powershell
$token = "YOUR_JWT_TOKEN"
$body = @{
  vessels = @(
    @{ vesselRef = "va"; arrivalTime = 6; departureTime = 63; unloadingTime = 10; loadingTime = 16 }
    @{ vesselRef = "vb"; arrivalTime = 23; departureTime = 50; unloadingTime = 9; loadingTime = 7 }
  )
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/scheduling/optimal" `
  -Method Post `
  -Headers @{ "Authorization" = "Bearer $token"; "Content-Type" = "application/json" } `
  -Body $body
```

**Option C: Postman**
1. Import: `PlanningScheduling/api/postman/Scheduling_API.postman_collection.json`
2. Set `token` variable
3. Run "Optimal Scheduling" request

## Available Endpoints

| Endpoint | Auth | Description |
|----------|------|-------------|
| `GET /api/scheduling/health` | ❌ | Health check |
| `GET /api/scheduling/sample-data` | ❌ | Sample vessels |
| `POST /api/scheduling/optimal` | ✅ | Optimal algorithm |
| `POST /api/scheduling/heuristic/eat` | ✅ | Early Arrival Time |
| `POST /api/scheduling/heuristic/edt` | ✅ | Early Departure Time |
| `POST /api/scheduling/heuristic/spt` | ✅ | Shortest Processing |
| `POST /api/scheduling/heuristic/mst` | ✅ | Minimum Slack Time |
| `POST /api/scheduling/heuristic/spt_improved` | ✅ | SPT Improved |
| `POST /api/scheduling/heuristic/custom` | ✅ | Custom Weighted |
| `POST /api/scheduling/compare` | ✅ | Compare all heuristics |

## Troubleshooting

**Problem:** `SWI-Prolog not found`
```powershell
# Install SWI-Prolog
winget install SWI-Prolog.SWI-Prolog

# Or add to PATH manually
$env:PATH += ";C:\Program Files\swipl\bin"
```

**Problem:** `401 Unauthorized`
- Get JWT token from login endpoint
- Set token in Postman or test script

**Problem:** `Too many vessels for optimal`
- Use heuristics instead for n > 10
- Try `/api/scheduling/compare`

## Documentation

- **Full API Docs:** `PlanningScheduling/api/README_API.md`
- **Implementation Details:** `PlanningScheduling/api/IMPLEMENTATION_SUMMARY.md`
- **Prolog Algorithms:** `PlanningScheduling/README.md`
