# 🚀 Quick Start Guide - Prolog Scheduling Module

## ⚡ Fast Testing

### Open SWI-Prolog in the correct directory:

```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\PlanningScheduling
swipl
```

### Load the main file:

```prolog
?- consult('prolog/vessel_scheduling.pl').
```

---

## 🎯 Test Commands

### 1️⃣ **Run Optimal Algorithm (US 3.4.2)**

```prolog
?- obtain_seq_shortest_delay(Seq, Delay).
```

**Expected Output:**
```
=== OPTIMAL SOLUTION ===
Best Sequence: [(va,6,31),(vc,32,48),(vb,49,64),(vd,65,72),(ve,73,84)]
Shortest Delay: 42 hours
Computation Time: 0.156 seconds
=======================
```

---

### 2️⃣ **Run Complexity Study (US 3.4.3)**

```prolog
?- complexity_study(Seq, Min, Max, Avg, Time).
```

**Expected Output:**
```
Analyzing 5 vessels...
=== COMPLEXITY STUDY RESULTS ===
Problem Size: 5 vessels
Total Solutions: 120
Minimum Delay: 42 hours
Maximum Delay: 89 hours
Average Delay: 65.50 hours
Computation Time: 0.156 seconds
================================
```

---

### 3️⃣ **Compare All Heuristics (US 3.4.4)**

```prolog
?- compare_all_heuristics.
```

**Expected Output:**
```
╔════════════════════════════════════════════╗
║     HEURISTICS COMPARISON STUDY            ║
╚════════════════════════════════════════════╝

=== EAT Heuristic ===
...

╔════════════════════════════════════════════╗
║            SUMMARY TABLE                   ║
╠════════════════════════════════════════════╣
║ EAT:          42 hours (0.000156 s)       ║
║ EDT:          45 hours (0.000143 s)       ║
║ SPT:          51 hours (0.000138 s)       ║
║ MST:          48 hours (0.000152 s)       ║
║ SPT Improved: 43 hours (0.000178 s)       ║
║ Custom:       44 hours (0.000149 s)       ║
╚════════════════════════════════════════════╝
```

---

### 4️⃣ **Test with Random Vessels**

```prolog
% Generate 30 random vessels
?- generate_random_vessels(30).

% Run heuristics (optimal would take too long!)
?- compare_all_heuristics.
```

---

## 📊 Advanced Testing

### Run complete complexity study:

```prolog
?- consult('tests/test_complexity.pl').
?- test_all_sizes.
?- export_results_csv.
```

**This will:**
- Test sizes from 5 to 11 vessels
- Save results to `complexity_results.csv`

---

### Run heuristics quality study:

```prolog
?- consult('tests/test_heuristics.pl').
?- test_heuristics_study.
```

**This will:**
- Generate 10 random datasets
- Test all 6 heuristics on each
- Identify the 2 best heuristics

---

## 🐛 Troubleshooting

### Error: "Undefined predicate"
**Solution:** Make sure you loaded the main file first:
```prolog
?- consult('prolog/vessel_scheduling.pl').
```

### Error: "No vessels defined"
**Solution:** The vessels are already in `vessel_scheduling.pl`. If you want to load a different dataset:
```prolog
?- consult('datasets/dataset_10vessels.pl').
```

### Error: "Permission denied"
**Solution:** Run SWI-Prolog from the `PlanningScheduling` directory:
```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\PlanningScheduling
swipl
```

---

## 📝 Quick Reference

| Command | Description |
|---------|-------------|
| `consult('file.pl').` | Load a Prolog file |
| `listing(vessel).` | Show all vessel facts |
| `halt.` | Exit SWI-Prolog |
| `trace.` | Enable debugging |
| `notrace.` | Disable debugging |

---

## 🎓 Next Steps

1. ✅ Test algorithms work correctly
2. 📊 Run complexity study and save results
3. 🏆 Identify 2 best heuristics
4. 🌐 Integrate with REST API (C#)
5. 🖥️ Create SPA interface
6. 📄 Write technical report

---

**Need help?** Check the full README.md in this folder!
