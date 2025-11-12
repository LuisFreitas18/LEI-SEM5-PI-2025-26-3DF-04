# Scheduling REST API - US 3.4.1

## 📋 Overview

REST API implementation for vessel scheduling algorithms using C# + Prolog integration.

**Implemented by:** Group 3DF-04  
**Sprint:** Sprint B  
**User Story:** US 3.4.1

---

## 🚀 API Endpoints

### Health Check
```http
GET /api/scheduling/health
```

**Response:**
```json
{
  "status": "healthy",
  "message": "Prolog scheduling API is operational",
  "timestamp": "2025-11-12T10:30:00Z"
}
```

---

### Optimal Scheduling (US 3.4.2)
```http
POST /api/scheduling/optimal
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "vessels": [
    {
      "vesselRef": "va",
      "arrivalTime": 6,
      "departureTime": 63,
      "unloadingTime": 10,
      "loadingTime": 16
    },
    {
      "vesselRef": "vb",
      "arrivalTime": 23,
      "departureTime": 50,
      "unloadingTime": 9,
      "loadingTime": 7
    }
  ]
}
```

**Response:**
```json
{
  "algorithm": "Optimal",
  "schedule": [
    {
      "vesselRef": "va",
      "startUnloadingTime": 6,
      "endLoadingTime": 31,
      "delay": 0
    },
    {
      "vesselRef": "vb",
      "startUnloadingTime": 32,
      "endLoadingTime": 47,
      "delay": 0
    }
  ],
  "totalDelay": 0,
  "computationTime": 0.152,
  "success": true
}
```

**Limitations:**
- **Max vessels:** 10 (due to O(n!) complexity)
- For larger datasets, use heuristics instead

---

### Heuristic Scheduling (US 3.4.4)
```http
POST /api/scheduling/heuristic/{name}
Authorization: Bearer {token}
Content-Type: application/json
```

**Available Heuristics:**
- `eat` - Early Arrival Time
- `edt` - Early Departure Time
- `spt` - Shortest Processing Time
- `mst` - Minimum Slack Time
- `spt_improved` - SPT with dynamic selection
- `custom` - Weighted combination (70% EDT + 30% SPT)

**Example:**
```http
POST /api/scheduling/heuristic/eat
```

**Request Body:**
```json
{
  "vessels": [...],
  "heuristic": "eat"
}
```

**Response:**
```json
{
  "algorithm": "EAT",
  "schedule": [...],
  "totalDelay": 5,
  "computationTime": 0.003,
  "success": true
}
```

---

### Compare All Heuristics
```http
POST /api/scheduling/compare
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "vessels": [...]
}
```

**Response:**
```json
{
  "results": [
    {
      "name": "EAT",
      "delay": 5,
      "time": 0.003,
      "schedule": [...]
    },
    {
      "name": "EDT",
      "delay": 3,
      "time": 0.002,
      "schedule": [...]
    }
  ],
  "bestHeuristic": "EDT",
  "bestDelay": 3
}
```

---

### Sample Data
```http
GET /api/scheduling/sample-data
```

Returns sample vessel data for testing purposes.

---

## 🔧 Architecture

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────┐
│   Client    │ ──────> │ C# Controller    │ ──────> │  Prolog     │
│ (SPA/API)   │  JSON   │ SchedulingCtrl   │ Process │  Bridge     │
└─────────────┘         └──────────────────┘         └─────────────┘
                                 │                            │
                                 │                            │
                                 v                            v
                        ┌──────────────┐           ┌──────────────────┐
                        │  DTOs        │           │ vessel_          │
                        │  (Domain/)   │           │ scheduling.pl    │
                        └──────────────┘           └──────────────────┘
```

### Components

1. **SchedulingController.cs**
   - REST endpoints
   - Request validation
   - Response formatting

2. **PrologBridge.cs**
   - Executes SWI-Prolog via `System.Diagnostics.Process`
   - Generates temporary Prolog files with vessel data
   - Parses Prolog output into C# objects

3. **SchedulingDtos.cs** (Domain/Shared/)
   - `VesselSchedulingDto`
   - `SchedulingResult`
   - `HeuristicsComparisonResult`
   - etc.

4. **vessel_scheduling.pl**
   - Core Prolog algorithms
   - Heuristics implementation

---

## 🧪 Testing

### Using cURL

**1. Health Check:**
```bash
curl http://localhost:5000/api/scheduling/health
```

**2. Optimal Scheduling:**
```bash
curl -X POST http://localhost:5000/api/scheduling/optimal \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "vessels": [
      {"vesselRef": "va", "arrivalTime": 6, "departureTime": 63, "unloadingTime": 10, "loadingTime": 16}
    ]
  }'
```

**3. Heuristic (EAT):**
```bash
curl -X POST http://localhost:5000/api/scheduling/heuristic/eat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "vessels": [...]
  }'
```

### Using Postman

1. Import collection: `PlanningScheduling/api/postman/Scheduling_API.postman_collection.json`
2. Set environment variables:
   - `baseUrl`: http://localhost:5000
   - `token`: Your JWT token
3. Run tests

---

## 🔐 Authentication

All endpoints (except `/health` and `/sample-data`) require JWT authentication with roles:
- `PortAuthorityOfficer`
- `Administrator`

---

## ⚡ Performance

| Vessels | Optimal (s) | Heuristics (s) |
|---------|-------------|----------------|
| 5       | ~0.15       | ~0.003         |
| 8       | ~50         | ~0.005         |
| 10      | ~4500       | ~0.008         |
| 20+     | N/A         | ~0.015         |

**Recommendation:** Use heuristics for n ≥ 10 vessels.

---

## 🐛 Error Handling

**Common Errors:**

1. **SWI-Prolog not found:**
```json
{
  "error": "SWI-Prolog not found. Please install SWI-Prolog and ensure it's in your PATH."
}
```

**Solution:** Install SWI-Prolog or add to PATH.

2. **Too many vessels for optimal:**
```json
{
  "error": "Optimal algorithm is not recommended for more than 10 vessels. Use heuristics instead.",
  "vesselsCount": 15,
  "recommendation": "POST /api/scheduling/heuristic/{name}"
}
```

3. **Invalid heuristic:**
```json
{
  "error": "Invalid heuristic: xyz",
  "validHeuristics": ["eat", "edt", "spt", "mst", "spt_improved", "custom"]
}
```

---

## 📝 Implementation Notes

### PrologBridge Workflow

1. **Create temporary .pl file** with:
   - Load main `vessel_scheduling.pl`
   - Assert dynamic vessel data
   - Execute query
   
2. **Execute SWI-Prolog:**
   ```bash
   swipl -s temp_12345.pl -g halt -t 'halt(1)'
   ```

3. **Parse output:**
   - Extract `RESULT:[(va,6,31),(vb,32,47)]|5`
   - Convert to C# DTOs

4. **Cleanup:**
   - Delete temporary file

### Security Considerations

- All file operations use `Path.GetTempFileName()` to prevent path traversal
- Prolog execution is sandboxed (no user input in file paths)
- Authorization required for all scheduling operations

---

## 🔄 Future Enhancements

- [ ] Multi-crane scheduling (US 3.4.5)
- [ ] WebSocket support for real-time updates
- [ ] Caching for repeated queries
- [ ] Async/await for long-running computations
- [ ] Swagger/OpenAPI documentation

---

## 👥 Team

**Group 3DF-04**  
**Repository:** LEI-SEM5-PI-2025-26-3DF-04  
**Branch:** main
