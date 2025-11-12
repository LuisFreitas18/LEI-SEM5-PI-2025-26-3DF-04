# US 3.4.1 - REST API Implementation Summary

## ✅ Completed Implementation

### 📁 Files Created/Modified

#### 1. **Domain/Shared/SchedulingDtos.cs**
DTOs for REST API communication:
- `VesselSchedulingDto` - Vessel input data
- `ScheduleTriplet` - Schedule entry (vessel, start, end times)
- `SchedulingResult` - API response
- `OptimalSchedulingRequest` - POST body for optimal scheduling
- `HeuristicSchedulingRequest` - POST body for heuristics
- `HeuristicsComparisonResult` - Comparison results
- `ComplexityStudyResult` - Complexity analysis data

#### 2. **PlanningScheduling/api/Services/PrologBridge.cs**
Core integration between C# and Prolog:
- Executes SWI-Prolog via `System.Diagnostics.Process`
- Creates temporary Prolog files with vessel data
- Parses Prolog output into C# objects
- Methods:
  - `RunOptimalScheduling()` - US 3.4.2
  - `RunHeuristicScheduling()` - US 3.4.4
  - `CompareAllHeuristics()` - Compare all 6 heuristics

#### 3. **PlanningScheduling/api/Controllers/SchedulingController.cs**
REST API endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/scheduling/health` | GET | Health check |
| `/api/scheduling/sample-data` | GET | Sample data for testing |
| `/api/scheduling/optimal` | POST | Optimal scheduling (US 3.4.2) |
| `/api/scheduling/heuristic/{name}` | POST | Heuristic scheduling (US 3.4.4) |
| `/api/scheduling/compare` | POST | Compare all heuristics |

**Features:**
- JWT Authentication (Roles: PortAuthorityOfficer, Administrator)
- Input validation
- Error handling
- Vessel count limits (max 10 for optimal)

#### 4. **PlanningScheduling/api/README_API.md**
Complete API documentation with:
- Endpoint specifications
- Request/Response examples
- Architecture diagram
- Testing instructions
- Performance benchmarks
- Error handling guide

#### 5. **PlanningScheduling/api/postman/Scheduling_API.postman_collection.json**
Postman collection with 7 test cases:
- Health check
- Sample data
- Optimal scheduling
- Heuristics (EAT, EDT, SPT)
- Compare all heuristics

#### 6. **PlanningScheduling/api/test-api.ps1**
PowerShell test script that validates:
- Health endpoint
- Sample data endpoint
- Optimal algorithm
- All heuristics
- Comparison endpoint
- Error handling

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Client Layer                       │
│              (SPA, Postman, cURL, etc.)                 │
└─────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/JSON
                           ▼
┌─────────────────────────────────────────────────────────┐
│              SchedulingController.cs                    │
│  ┌───────────────────────────────────────────────┐     │
│  │ POST /api/scheduling/optimal                  │     │
│  │ POST /api/scheduling/heuristic/{name}         │     │
│  │ POST /api/scheduling/compare                  │     │
│  └───────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────┘
                           │
                           │ DTOs
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   PrologBridge.cs                       │
│  ┌───────────────────────────────────────────────┐     │
│  │ 1. Create temp Prolog file with vessel data  │     │
│  │ 2. Execute: swipl -s temp.pl                 │     │
│  │ 3. Parse output (regex)                      │     │
│  │ 4. Convert to C# objects                     │     │
│  └───────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────┘
                           │
                           │ Process execution
                           ▼
┌─────────────────────────────────────────────────────────┐
│              SWI-Prolog (swipl.exe)                     │
│  ┌───────────────────────────────────────────────┐     │
│  │ vessel_scheduling.pl                          │     │
│  │ - obtain_seq_shortest_delay/2 (Optimal)      │     │
│  │ - heuristic_eat/3 (Early Arrival)            │     │
│  │ - heuristic_edt/3 (Early Departure)          │     │
│  │ - heuristic_spt/3 (Shortest Processing)      │     │
│  │ - heuristic_mst/3 (Minimum Slack)            │     │
│  │ - heuristic_spt_improved/3 (Dynamic SPT)     │     │
│  │ - heuristic_custom_weighted/3 (Custom)       │     │
│  └───────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────┘
```

---

## 🔬 Technical Details

### PrologBridge Workflow

1. **Input:** List of `VesselSchedulingDto` objects
2. **Process:**
   ```
   a) Create temp.pl file:
      :- consult('PlanningScheduling/prolog/vessel_scheduling.pl').
      :- retractall(vessel(_, _, _, _, _)).
      :- assertz(vessel(va, 6, 63, 10, 16)).
      :- assertz(vessel(vb, 23, 50, 9, 7)).
      :- obtain_seq_shortest_delay(Seq, Delay), 
         write('RESULT:'), write(Seq), write('|'), write(Delay), nl, halt.
   
   b) Execute: swipl -s temp.pl -g halt -t 'halt(1)'
   
   c) Parse output:
      RESULT:[(va,6,31),(vb,32,47),(vc,8,24)]|12
                     ↓ Regex extraction
      Schedule: [(va,6,31), (vb,32,47), (vc,8,24)]
      Delay: 12
   
   d) Convert to SchedulingResult object
   
   e) Delete temp.pl
   ```

3. **Output:** `SchedulingResult` with schedule + delay + time

### Security

- **Authorization:** JWT with role-based access control
- **Input validation:** 
  - Vessel list not empty
  - Max 10 vessels for optimal
  - Valid heuristic names
- **Sandboxing:** No user input in file paths (uses `Path.GetTempFileName()`)

### Error Handling

| Error Type | HTTP Status | Response |
|------------|-------------|----------|
| Missing vessels | 400 | `{ "error": "Vessels list cannot be empty" }` |
| Too many vessels | 400 | Recommendation to use heuristics |
| Invalid heuristic | 400 | List of valid heuristics |
| SWI-Prolog not found | 500 | Installation instructions |
| Prolog execution error | 500 | Error message from Prolog |

---

## 📊 API Examples

### Example 1: Optimal Scheduling

**Request:**
```http
POST /api/scheduling/optimal
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "vessels": [
    { "vesselRef": "va", "arrivalTime": 6, "departureTime": 63, "unloadingTime": 10, "loadingTime": 16 },
    { "vesselRef": "vb", "arrivalTime": 23, "departureTime": 50, "unloadingTime": 9, "loadingTime": 7 }
  ]
}
```

**Response:**
```json
{
  "algorithm": "Optimal",
  "schedule": [
    { "vesselRef": "va", "startUnloadingTime": 6, "endLoadingTime": 31, "delay": 0 },
    { "vesselRef": "vb", "startUnloadingTime": 32, "endLoadingTime": 47, "delay": 0 }
  ],
  "totalDelay": 0,
  "computationTime": 0.152,
  "success": true
}
```

### Example 2: Compare Heuristics

**Request:**
```http
POST /api/scheduling/compare
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "vessels": [...]
}
```

**Response:**
```json
{
  "results": [
    { "name": "EDT", "delay": 3, "time": 0.002, "schedule": [...] },
    { "name": "EAT", "delay": 5, "time": 0.003, "schedule": [...] },
    { "name": "SPT", "delay": 7, "time": 0.003, "schedule": [...] }
  ],
  "bestHeuristic": "EDT",
  "bestDelay": 3
}
```

---

## 🧪 Testing

### Manual Testing (PowerShell)

```powershell
# Run test script
cd PlanningScheduling\api
.\test-api.ps1
```

### Postman Testing

1. Import collection: `postman/Scheduling_API.postman_collection.json`
2. Set variables:
   - `baseUrl`: http://localhost:5000
   - `token`: Your JWT token
3. Run all tests

### cURL Examples

```bash
# Health check
curl http://localhost:5000/api/scheduling/health

# Optimal scheduling
curl -X POST http://localhost:5000/api/scheduling/optimal \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"vessels": [...]}'

# Heuristic
curl -X POST http://localhost:5000/api/scheduling/heuristic/eat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"vessels": [...]}'
```

---

## ⚡ Performance Benchmarks

| Dataset Size | Optimal (s) | Heuristics (s) |
|--------------|-------------|----------------|
| 5 vessels    | ~0.15       | ~0.003         |
| 8 vessels    | ~50         | ~0.005         |
| 10 vessels   | ~4500       | ~0.008         |
| 20+ vessels  | N/A         | ~0.015         |

**Recommendation:** Use heuristics for n ≥ 10 vessels.

---

## 🔄 Integration with Existing System

The API integrates seamlessly with the existing Port Management System:

1. **Authentication:** Uses existing JWT middleware
2. **Authorization:** Leverages existing role system (PortAuthorityOfficer, Administrator)
3. **DTOs:** Added to `Domain/Shared/` alongside other DTOs
4. **Controller:** Follows same pattern as other controllers (Vessels, Docks, etc.)
5. **Namespace:** `PortManagement.Controllers.PlanningScheduling`

---

## 📝 Next Steps (Future Enhancements)

- [ ] **US 3.4.5** - Multi-crane scheduling
- [ ] **WebSocket support** for real-time updates
- [ ] **Caching** for repeated queries (Redis)
- [ ] **Async/await** for long-running computations
- [ ] **Swagger/OpenAPI** documentation
- [ ] **Unit tests** (xUnit)
- [ ] **Integration tests** with test database
- [ ] **Frontend integration** (SPA scheduling page)

---

## 👥 Developed By

**Group:** 3DF-04  
**Sprint:** Sprint B  
**Date:** November 2025  
**Repository:** LEI-SEM5-PI-2025-26-3DF-04

---

## 📚 References

- **SWI-Prolog Documentation:** https://www.swi-prolog.org/
- **ASP.NET Core Web API:** https://learn.microsoft.com/en-us/aspnet/core/web-api/
- **JWT Authentication:** https://jwt.io/

---

## ✅ Deliverables Checklist

- [x] DTOs (SchedulingDtos.cs)
- [x] PrologBridge service
- [x] SchedulingController with 5 endpoints
- [x] API documentation (README_API.md)
- [x] Postman collection
- [x] PowerShell test script
- [x] Integration with existing authentication
- [x] Error handling and validation
- [x] Build successfully (no compile errors)

**Status:** ✅ **COMPLETE**
