# Planning & Scheduling Module

## 📋 Overview
This module implements scheduling algorithms for vessel unloading/loading operations as part of the Port Management System.

**Developed by:** Group 3DF-04  
**Course:** IARTI 2025/2026

---

## 🚀 Quick Start - Running the Application

### Prerequisites
- **SWI-Prolog** 8.4+ ([Download](https://www.swi-prolog.org/download/stable))
- **.NET 8.0+**
- **Node.js 18+**

### Start All Services

**1. Backend C# API (Ports 5000/5001):**
```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04
dotnet run
```

**2. Prolog Scheduling Server (Port 8080):**
```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\PlanningScheduling\prolog-server
node src/server.js
```

**3. Frontend React (Port 3000):**
```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\spa
npm run dev
```

Access the application at: `http://localhost:3000`

---

## 📂 Project Structure

```
PlanningScheduling/
│
├── prolog/                          # Core Prolog algorithms
│   └── vessel_scheduling.pl        # Main scheduling logic
│
├── prolog-server/                   # Node.js HTTP server
│   ├── src/
│   │   ├── server.js               # Express server
│   │   ├── routes/                 # API routes
│   │   ├── services/               # Prolog executor
│   │   └── middleware/             # Validators
│   └── config/                     # Configuration
│
├── api/                            # C# REST API integration
│   ├── Controllers/SchedulingController.cs
│   └── Services/PrologBridge.cs
│
├── tests/                          # Test scripts
│   ├── test_complexity.pl
│   └── test_heuristics.pl
│
├── datasets/                       # Test datasets
└── results/                        # Experimental results
```

---

## 🎯 Testing Algorithms Directly in Prolog

### Open SWI-Prolog:
```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\PlanningScheduling
swipl
```

### Load the main file:
```prolog
?- consult('prolog/vessel_scheduling.pl').
```

### Test Commands:

**Optimal Algorithm (US 3.4.2):**
```prolog
?- obtain_seq_shortest_delay(Seq, Delay).
```

**Complexity Study (US 3.4.3):**
```prolog
?- complexity_study(Seq, Min, Max, Avg, Time).
```

**Compare All Heuristics (US 3.4.4):**
```prolog
?- compare_all_heuristics.
```

**Generate Random Test Data:**
```prolog
?- generate_random_vessels(30).
?- compare_all_heuristics.
```

---

## 🌐 REST API Endpoints

The C# backend provides these endpoints:

```
POST   /api/scheduling/optimal           - Run optimal algorithm
POST   /api/scheduling/heuristic/{name}  - Run specific heuristic
POST   /api/scheduling/compare           - Compare all heuristics
GET    /api/scheduling/sample-data       - Get sample vessel data
```

**Supported Heuristic Names:**
- `eat` - Early Arrival Time
- `edt` - Early Departure Time
- `spt` - Shortest Processing Time
- `mst` - Minimum Slack Time
- `spt_improved` - SPT Improved
- `custom` - Custom Weighted

---

## 🔬 Algorithms Implemented

### **1. Optimal Algorithm (US 3.4.2)**
- **Strategy:** Brute-force (generates all permutations)
- **Complexity:** O(n!)
- **Use case:** Small problem instances (≤ 10 vessels)

### **2. Heuristics (US 3.4.4)**

| Heuristic | Description | Time Complexity |
|-----------|-------------|-----------------|
| **EAT** | Early Arrival Time | O(n log n) |
| **EDT** | Early Departure Time | O(n log n) |
| **SPT** | Shortest Processing Time | O(n log n) |
| **MST** | Minimum Slack Time | O(n log n) |
| **SPT Improved** | Dynamic SPT with availability | O(n²) |
| **Custom** | Weighted combination (70% EDT + 30% SPT) | O(n log n) |

---

## 📈 Expected Results

### **Complexity Study (5-10 vessels)**

| Vessels | Solutions | Time (s) |
|---------|-----------|----------|
| 5 | 120 | ~0.15 |
| 6 | 720 | ~0.9 |
| 7 | 5,040 | ~6.3 |
| 8 | 40,320 | ~50 |
| 9 | 362,880 | ~450 |
| 10 | 3,628,800 | ~4,500 |

**Conclusion:** Exponential growth → heuristics needed for n ≥ 10

---

## 📝 Implementation Status

- ✅ US 3.4.1 - REST API (C# Controller + Node.js Bridge)
- ✅ US 3.4.2 - Optimal algorithm
- ✅ US 3.4.3 - Complexity study
- ✅ US 3.4.4 - Heuristics (6 algorithms)
- ✅ Frontend - Scheduling Page with visualization
- ✅ Full-stack integration (React → C# → Node.js → Prolog)

---

## 👥 Team

**Repository:** Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04  
**Branch:** main
