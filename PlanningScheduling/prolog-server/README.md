# Prolog Scheduling Server

HTTP server that wraps Prolog scheduling algorithms for vessel scheduling optimization.

## Architecture

```
┌─────────────┐      HTTP       ┌──────────────────┐      spawn      ┌─────────────┐
│   C# API    │  ──────────────> │   Node.js Server │  ─────────────> │  SWI-Prolog │
│  Backend    │  <──────────────  │  (Express + CORS)│  <─────────────  │  Algorithms │
└─────────────┘      JSON       └──────────────────┘      stdout     └─────────────┘
                                         │
                                         ├─ optimal_scheduling.pl
                                         ├─ heuristics.pl
                                         └─ multi_crane_scheduling.pl
```

## Features

- **3 Scheduling Algorithms:**
  - **Optimal:** Constraint Logic Programming (CLP) - O(n!)
  - **Heuristic:** First-Come-First-Served (FCFS) - O(n log n)
  - **Multi-Crane:** Multi-crane optimization with fallback

- **REST API:** 5 endpoints for scheduling operations
- **Validation:** Request validation with detailed error messages
- **Timeout Handling:** 30-second default timeout with configurable values
- **CORS:** Configurable origins for frontend integration
- **Health Checks:** `/health` endpoint for monitoring
- **Error Handling:** Centralized error handling with suggestions

## Installation

### Prerequisites

- **Node.js 18+**
- **SWI-Prolog 8.4+**
- **npm 9+**

### Local Development

```bash
cd PlanningScheduling/prolog-server

# Install dependencies
npm install

# Start server
npm start

# Development mode (auto-reload)
npm run dev
```

Server runs on **http://localhost:8080**

### Docker Deployment

```bash
cd PlanningScheduling/docker

# Build and start
docker-compose up --build

# Stop
docker-compose down
```

## API Endpoints

### Health Check
```http
GET /health
```

Response:
```json
{
  "status": "healthy",
  "uptime": 1234.56,
  "timestamp": "2025-11-20T10:00:00.000Z",
  "environment": "development",
  "prolog": {
    "executable": "swipl",
    "scriptsDir": "../prolog",
    "timeout": 30000
  }
}
```

### Algorithm Information
```http
GET /api/scheduling/info
```

### Optimal Scheduling
```http
POST /api/scheduling/optimal
Content-Type: application/json

{
  "date": "2025-11-20",
  "vessels": [
    {
      "vesselId": "V001",
      "arrivalTime": "2025-11-20T08:00:00Z",
      "desiredDepartureTime": "2025-11-20T14:00:00Z",
      "operationDurationHours": 4
    }
  ]
}
```

Response:
```json
{
  "success": true,
  "algorithm": "optimal",
  "result": {
    "assignments": [
      {
        "vesselId": "V001",
        "startTime": 8,
        "endTime": 12,
        "desiredEnd": 14,
        "delay": 0
      }
    ],
    "totalDelay": 0,
    "vesselsScheduled": 1
  },
  "computationTimeMs": 1234
}
```

### Heuristic Scheduling
```http
POST /api/scheduling/heuristic
```
Same request/response format as optimal.

### Multi-Crane Scheduling
```http
POST /api/scheduling/multi-crane
```
Same request/response format as optimal.

### Compare All Algorithms
```http
POST /api/scheduling/compare
```

Runs all three algorithms in parallel and returns comparison results.

## Configuration

### Environment Variables (`.env`)

```bash
# Server
PORT=8080
NODE_ENV=development

# Prolog
PROLOG_PATH=swipl
PROLOG_SCRIPTS_DIR=../prolog
PROLOG_TIMEOUT_MS=30000

# Limits
MAX_VESSELS=50

# CORS
CORS_ORIGINS=http://localhost:5000,http://localhost:3000,http://localhost:5173
```

### C# Backend Configuration (`appsettings.json`)

```json
{
  "PrologServer": {
    "BaseUrl": "http://localhost:8080",
    "TimeoutSeconds": 60
  }
}
```

## Testing

### Using curl

```bash
# Health check
curl http://localhost:8080/health

# Optimal scheduling
curl -X POST http://localhost:8080/api/scheduling/optimal \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2025-11-20",
    "vessels": [
      {
        "vesselId": "V001",
        "arrivalTime": "2025-11-20T08:00:00Z",
        "desiredDepartureTime": "2025-11-20T14:00:00Z",
        "operationDurationHours": 4
      }
    ]
  }'
```

### Using Postman

Import collection:
1. Create new request: `POST http://localhost:8080/api/scheduling/optimal`
2. Set `Content-Type: application/json`
3. Add body (see above)
4. Send request

## Error Handling

### Validation Errors (400)
```json
{
  "success": false,
  "error": "Invalid vessel at index 0",
  "vessel": "V001",
  "messages": [
    "operationDurationHours must be between 1 and 24"
  ]
}
```

### Timeout Errors (408)
```json
{
  "success": false,
  "error": "Request timeout",
  "message": "Prolog execution exceeded 30000ms timeout",
  "suggestion": "Try using the heuristic algorithm for faster results with large datasets"
}
```

### Prolog Execution Errors (500)
```json
{
  "success": false,
  "error": "Prolog execution failed",
  "message": "Process exited with code 1",
  "suggestion": "Check that vessel data is valid and Prolog scripts are accessible"
}
```

## Project Structure

```
prolog-server/
├── src/
│   ├── server.js                 # Express server
│   ├── routes/
│   │   └── scheduling.js         # REST endpoints
│   ├── services/
│   │   └── prologExecutor.js     # Prolog bridge
│   └── middleware/
│       ├── validator.js          # Request validation
│       └── errorHandler.js       # Error handling
├── config/
│   └── server.config.js          # Configuration
├── tests/                        # Unit tests (future)
├── .env                          # Environment variables
├── .env.production               # Production env
├── package.json                  # Dependencies
└── README.md                     # This file
```

## Troubleshooting

### Server won't start
- Check if port 8080 is available: `netstat -ano | findstr :8080`
- Verify SWI-Prolog is installed: `swipl --version`
- Check `.env` file exists and is configured

### Timeout errors
- Increase `PROLOG_TIMEOUT_MS` in `.env`
- Use heuristic algorithm for large datasets (>20 vessels)
- Reduce number of vessels

### Prolog executable not found
- Set `PROLOG_PATH` in `.env` to full path (e.g., `C:\Program Files\swipl\bin\swipl.exe`)
- Add SWI-Prolog to PATH environment variable

### CORS errors
- Add frontend origin to `CORS_ORIGINS` in `.env`
- Restart server after configuration changes

## Performance Recommendations

| Dataset Size | Recommended Algorithm | Expected Time |
|--------------|----------------------|---------------|
| < 10 vessels | Optimal              | < 5 seconds   |
| 10-20 vessels | Multi-Crane         | < 10 seconds  |
| > 20 vessels | Heuristic            | < 1 second    |

## Integration with C# Backend

The C# backend uses `PrologBridge` service to communicate with this server:

```csharp
public class PrologBridge
{
    private readonly HttpClient _httpClient;
    
    public async Task<SchedulingResult> RunOptimalSchedulingAsync(
        List<VesselSchedulingDto> vessels)
    {
        var request = ConvertToServerRequest(vessels);
        var response = await _httpClient.PostAsJsonAsync(
            "/api/scheduling/optimal", request);
        // ...
    }
}
```

Registered in `Startup.cs`:
```csharp
services.AddHttpClient<PortManagement.PlanningScheduling.Services.PrologBridge>();
```

## License

ISC

## Contributors

LEI-SEM5-PI-2025-26-3DF-04
