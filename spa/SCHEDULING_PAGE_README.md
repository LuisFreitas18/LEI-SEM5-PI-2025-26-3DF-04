# Scheduling Page - Frontend Documentation

## 📋 Overview

Interactive web page for vessel scheduling using optimal algorithms and heuristics.

**User Story:** US 3.4.1 - Frontend (SPA)  
**Technology:** React + TypeScript + Vite  
**Integration:** REST API (`/api/scheduling`)

---

## 🎯 Features

### 1. Vessel Management
- ➕ **Add vessels** manually
- 📥 **Load sample data** (5 vessels)
- ❌ **Remove vessels** individually
- 🗑️ **Clear all** vessels at once

### 2. Algorithm Selection

#### ⚡ Optimal Algorithm
- Finds absolute best schedule
- **Complexity:** O(n!)
- **Limitation:** Max 10 vessels
- **Use case:** Small datasets where optimal solution is critical

#### 🎯 Heuristic Algorithms (6 options)
- **EAT** - Early Arrival Time
- **EDT** - Early Departure Time  
- **SPT** - Shortest Processing Time
- **MST** - Minimum Slack Time
- **SPT Improved** - Dynamic selection
- **Custom** - Weighted (70% EDT + 30% SPT)

#### 📊 Compare All Heuristics
- Runs all 6 heuristics simultaneously
- Shows ranking by delay
- Visual quality comparison

### 3. Results Display

- **Single Result View:**
  - Algorithm name
  - Total delay (hours)
  - Computation time (seconds)
  - Detailed schedule table
  - On-time vs Delayed status

- **Comparison View:**
  - 🏆 Best heuristic highlighted
  - Results table with ranking
  - Visual quality bars
  - Performance metrics

---

## 🚀 Usage

### Access
Navigate to: **http://localhost:5173/scheduling**

**Required Role:** PortAuthorityOfficer or Administrator

### Workflow

1. **Add Vessels**
   - Click "Add Vessel" button
   - Fill form:
     - Vessel Reference (e.g., "VA")
     - Arrival Time (hours)
     - Departure Time (hours)
     - Unloading Time (hours)
     - Loading Time (hours)
   - Click "Add Vessel"

2. **Or Load Sample Data**
   - Click "Load Sample Data"
   - 5 pre-configured vessels loaded

3. **Select Algorithm**
   - Choose between:
     - Optimal (≤10 vessels)
     - Heuristic (any size)
     - Compare All (benchmark)

4. **Run Scheduling**
   - Click "Run Scheduling"
   - View results

5. **Analyze Results**
   - Check total delay
   - Review schedule order
   - Compare different heuristics

---

## 📂 File Structure

```
spa/src/
├── types/
│   └── scheduling.types.ts       # TypeScript interfaces
├── services/
│   └── api/
│       └── schedulingService.ts  # API client
├── pages/
│   ├── SchedulingPage.tsx        # Main component
│   └── SchedulingPage.css        # Styles
├── routing/
│   └── AppRoutes.tsx             # Route definition
├── components/layout/
│   └── Header.tsx                # Navigation menu
└── i18n/translations/
    ├── en.ts                     # English translations
    └── pt.ts                     # Portuguese translations
```

---

## 🔗 API Integration

The page communicates with the backend API:

| Frontend Action | API Endpoint | Method |
|----------------|--------------|--------|
| Load Sample | `GET /api/scheduling/sample-data` | GET |
| Optimal Scheduling | `POST /api/scheduling/optimal` | POST |
| Heuristic | `POST /api/scheduling/heuristic/{name}` | POST |
| Compare All | `POST /api/scheduling/compare` | POST |

**Request Format:**
```json
{
  "vessels": [
    {
      "vesselRef": "va",
      "arrivalTime": 6,
      "departureTime": 63,
      "unloadingTime": 10,
      "loadingTime": 16
    }
  ]
}
```

**Response Format:**
```json
{
  "algorithm": "Optimal",
  "schedule": [...],
  "totalDelay": 0,
  "computationTime": 0.152,
  "success": true
}
```

---

## 🎨 UI Components

### Input Section
- Vessel table with actions
- Add vessel form (modal)
- Sample data loader

### Algorithm Selector
- Radio buttons for algorithm type
- Dropdown for heuristic selection
- Descriptions for each option

### Results Section
- Summary cards:
  - Algorithm name
  - Total delay (highlighted)
  - Computation time
  - Vessels count

- Schedule Table:
  - Order number
  - Vessel reference
  - Start/End times
  - Duration
  - Status (On Time / Delayed)

- Comparison Table:
  - Ranking (🥇🥈🥉)
  - Heuristic name
  - Delay & Time
  - Quality bar (visual)

---

## 🎨 Styling

- **Modern card-based design**
- **Responsive layout** (mobile-friendly)
- **Color-coded status**:
  - ✅ Green = On Time
  - ⚠️ Red = Delayed
  - 🏆 Gold = Best Result
- **Smooth transitions & hover effects**
- **Loading states** with disabled buttons

---

## 🧪 Testing

### Manual Testing Steps

1. **Load Sample Data**
   - Verify 5 vessels loaded
   - Check data accuracy

2. **Test Optimal Algorithm**
   - Add ≤ 10 vessels
   - Run optimal
   - Verify result displayed

3. **Test Heuristics**
   - Select each heuristic
   - Run scheduling
   - Compare delays

4. **Test Comparison**
   - Click "Compare All"
   - Verify all 6 heuristics run
   - Check ranking order

5. **Test Validation**
   - Try optimal with >10 vessels → Error
   - Try with 0 vessels → Error
   - Add vessel with invalid data → Error

6. **Test Responsiveness**
   - Resize browser window
   - Check mobile view
   - Verify buttons/tables adapt

---

## 🔒 Security

- **JWT Authentication** required
- **Role-based access** (PortAuthorityOfficer, Administrator)
- **Input validation** on frontend
- **API error handling**

---

## 🌐 Internationalization

Supports English and Portuguese:

**English:**
- Navigation: "Scheduling"
- Buttons: "Add Vessel", "Run Scheduling", etc.

**Portuguese:**
- Navigation: "Agendamento"
- Buttons: "Adicionar Navio", "Executar Agendamento", etc.

---

## 📊 Example Scenarios

### Scenario 1: Small Dataset (5 vessels)
1. Load sample data
2. Run optimal algorithm
3. Result: Delay = 0 hours, Time = 0.15s

### Scenario 2: Compare Heuristics
1. Load sample data
2. Select "Compare All Heuristics"
3. Result: EDT wins with 3 hours delay

### Scenario 3: Large Dataset (15+ vessels)
1. Add 15 vessels manually
2. Try optimal → Error (max 10)
3. Use heuristic instead → Success

---

## 🐛 Troubleshooting

**Problem:** "Vessels list cannot be empty"  
**Solution:** Add at least one vessel

**Problem:** "Optimal algorithm is limited to 10 vessels"  
**Solution:** Use heuristics for larger datasets

**Problem:** Blank screen  
**Solution:** Check browser console for errors

**Problem:** Not authenticated  
**Solution:** Login with PortAuthorityOfficer role

---

## 🚀 Development

### Run Development Server
```bash
cd spa
npm install
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

---

## ✅ Completed Features

- [x] Vessel input form
- [x] Sample data loader
- [x] Algorithm selection (Optimal/Heuristic/Compare)
- [x] Results display (single & comparison)
- [x] Status indicators (On Time/Delayed)
- [x] Responsive design
- [x] Error handling & validation
- [x] Loading states
- [x] Internationalization (EN/PT)
- [x] Role-based access control
- [x] API integration

---

## 👥 Team

**Group:** 3DF-04  
**Sprint:** Sprint B  
**Date:** November 2025
