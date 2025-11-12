# Planning & Scheduling Module - Sprint B

## 📋 Overview
This module implements scheduling algorithms for vessel unloading/loading operations as part of the Port Management System.

**Developed by:** Group 3DF-04  
**Course:** IARTI 2025/2026  
**Sprint:** Sprint B

---

## 📂 Project Structure

```
PlanningScheduling/
│
├── prolog/                          # Core Prolog algorithms
│   └── vessel_scheduling.pl        # Main scheduling logic (US 3.4.2, 3.4.3, 3.4.4)
│
├── tests/                           # Test scripts
│   ├── test_complexity.pl          # Complexity study (US 3.4.3)
│   └── test_heuristics.pl          # Heuristics comparison (US 3.4.4)
│
├── datasets/                        # Test datasets
│   └── (To be populated with vessel configurations)
│
├── results/                         # Experimental results
│   ├── graphs/                     # Charts and visualizations
│   └── (CSV files will be generated here)
│
└── api/                            # REST API (US 3.4.1)
    └── (To be implemented in C#)
```

---

## 🚀 Requirements

- **SWI-Prolog** 8.4+ ([Download](https://www.swi-prolog.org/download/stable))
- **.NET 8.0+** (for REST API integration)
- **Node.js 18+** (optional, for frontend)

---

## 🔧 Installation

### 1. Install SWI-Prolog

**Windows:**
```powershell
winget install SWI-Prolog.SWI-Prolog
```

**Linux:**
```bash
sudo apt install swi-prolog
```

**macOS:**
```bash
brew install swi-prolog
```

### 2. Verify Installation
```powershell
swipl --version
```

---

## 🎯 Usage Guide

### **US 3.4.2 - Optimal Scheduling Algorithm**

```prolog
% Open SWI-Prolog
swipl

% Load the main file
?- consult('prolog/vessel_scheduling.pl').

% Run optimal algorithm (generates all permutations)
?- obtain_seq_shortest_delay(Seq, Delay).
```

### **US 3.4.3 - Complexity Study**

```prolog
% Load the main file
?- consult('prolog/vessel_scheduling.pl').

% Run complexity study
?- complexity_study(Seq, Min, Max, Avg, Time).
```

### **US 3.4.4 - Heuristics Comparison**

```prolog
% Load the main file
?- consult('prolog/vessel_scheduling.pl').

% Compare all 6 heuristics
?- compare_all_heuristics.

% Test individual heuristics:
?- heuristic_eat(Seq, Delay, Time).      % Early Arrival Time
?- heuristic_edt(Seq, Delay, Time).      % Early Departure Time
?- heuristic_spt(Seq, Delay, Time).      % Shortest Processing Time
?- heuristic_mst(Seq, Delay, Time).      % Minimum Slack Time
?- heuristic_spt_improved(Seq, Delay, Time).  % SPT Improved
?- heuristic_custom_weighted(Seq, Delay, Time). % Custom (EDT+SPT)
```

### **Generate Random Datasets**

```prolog
% Generate 30 random vessels
?- generate_random_vessels(30).

% Then run any algorithm
?- compare_all_heuristics.
```

---

## 📊 Experimental Tests

### **Test Complexity with Multiple Sizes**

```prolog
?- consult('tests/test_complexity.pl').
?- test_all_sizes.  % Tests sizes 5-11
?- export_results_csv.  % Export to CSV
```

### **Test Heuristics Quality**

```prolog
?- consult('tests/test_heuristics.pl').
?- test_heuristics_study.  % Tests 10 random datasets
```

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

## 🌐 REST API Integration (US 3.4.1)

### **Endpoints to Implement (C# Controller)**

```csharp
POST /api/scheduling/optimal
POST /api/scheduling/heuristic/{name}
GET /api/scheduling/compare
```

---

## 📝 To-Do List

### **Implementation Checklist**

- [x] US 3.4.1 - REST API (C# Controller + PrologBridge)
- [x] US 3.4.2 - Optimal algorithm
- [x] US 3.4.3 - Complexity study
- [x] US 3.4.4 - Heuristics (6 algorithms)
- [x] Frontend (SPA) - Scheduling Page
- [ ] US 3.4.5 - Multi-crane scheduling
- [ ] Technical Report (PDF)

---

## 🧪 Running Tests

```powershell
# Navigate to PlanningScheduling directory
cd PlanningScheduling

# Run SWI-Prolog with test file
swipl -s tests/test_complexity.pl -g "test_all_sizes" -t halt

# Or interactive mode
swipl
?- consult('tests/test_complexity.pl').
?- test_all_sizes.
```

---

## 👥 Team Contact

For questions about this module, contact the team at:
- **Repository:** Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04
- **Branch:** main
