# US 4.3.3 - Dock Rebalancing

**As a Port Authority Officer**, I want the system to rebalance the distribution of approved Vessel Visit Notifications across available docks for a given day, so that the port's resource utilization is optimized, delays are minimized, and the overall schedule remains fair and balanced.

## Implementation Summary

**Status**: ✅ Implemented (Backend + Frontend)

**Date**: 2025-01-XX

**Files Modified/Created**:
- ✅ **Backend DTOs**: `PlanningScheduling/api/Models/RebalancingDtos.cs`
- ✅ **Backend Service**: `PlanningScheduling/api/Services/RebalancingService.cs`
- ✅ **Backend Controller**: `PlanningScheduling/api/Controllers/RebalancingController.cs`
- ✅ **Dependency Injection**: Updated `Startup.cs` to register RebalancingService
- ✅ **Frontend Service**: `spa/src/services/api/rebalancingService.ts`
- ✅ **Frontend Page**: `spa/src/pages/DockRebalancingPage.tsx`
- ✅ **Routing**: Updated `AppRoutes.tsx` with `/dock-rebalancing` route
- ✅ **Navigation**: Added "Rebalancing" link to Header.tsx

---

## Features

### 1. **Simulate Rebalancing**
- Analyzes current dock assignments for approved vessel visits on a given date
- Calculates optimal redistribution to:
  - Minimize total vessel delays
  - Balance dock utilization (avoid overloaded/underutilized docks)
  - Consider crane availability (optional)
- Provides before/after comparison with performance metrics

### 2. **Performance Metrics**
- **Total Vessels**: Number of vessels to be rebalanced
- **Total Delay**: Sum of all expected delays (hours)
- **Average Delay**: Mean delay per vessel
- **Max Delay**: Worst-case delay for a single vessel
- **Utilization Variance**: Measure of imbalance across docks
- **Overloaded Docks**: Number of docks exceeding estimated capacity
- **Underutilized Docks**: Number of docks with <30% utilization

### 3. **Rebalancing Algorithm**
The system uses a **greedy algorithm** to propose optimal assignments:
1. Sort vessels by ETA (earliest first)
2. For each vessel:
   - Find dock with lowest utilization that still has capacity
   - If `considerCraneAvailability=true`, prefer docks with more cranes
   - Calculate expected delay based on overlapping vessels
3. Compare current vs proposed assignments
4. Recommend rebalancing if:
   - Delay reduction > 5%, OR
   - Utilization variance improves by > 0.05, OR
   - Overload reduction > 0

### 4. **Apply Rebalancing**
Once simulation is approved:
- Updates `VesselVisit.DockId` for each reassigned vessel
- Creates audit trail with `DecisionLog` entries (timestamp, officer ID, status)
- Commits all changes atomically (transaction)

---

## API Endpoints

### `POST /api/dock-rebalancing/simulate`
**Request Body**:
```json
{
  "date": "2025-01-15T00:00:00Z",
  "considerCraneAvailability": true
}
```

**Response**:
```json
{
  "date": "2025-01-15T00:00:00Z",
  "needsRebalancing": true,
  "reason": "Rebalancing recommended: 23.5% delay reduction",
  "currentAssignments": [
    {
      "dockId": "dock-1",
      "dockName": "Dock A",
      "capacity": 5,
      "craneCount": 2,
      "assignedVessels": [...],
      "utilization": 1.2,
      "expectedDelay": 12.5
    }
  ],
  "proposedAssignments": [...],
  "currentMetrics": {
    "totalVessels": 10,
    "totalDelay": 45.3,
    "averageDelay": 4.53,
    "maxDelay": 12.5,
    "utilizationVariance": 0.34,
    "overloadedDocks": 2,
    "underutilizedDocks": 1
  },
  "proposedMetrics": {...},
  "improvement": {
    "delayReduction": 10.6,
    "delayReductionPercentage": 23.5,
    "utilizationBalance": 0.15,
    "overloadReduction": 1,
    "isWorthwhile": true
  },
  "reassignments": [
    {
      "vesselVisitId": "vv-123",
      "vesselId": "v-456",
      "originalDockId": "dock-1",
      "newDockId": "dock-2"
    }
  ]
}
```

### `POST /api/dock-rebalancing/apply`
**Request Body**:
```json
{
  "date": "2025-01-15T00:00:00Z",
  "reassignments": [
    {
      "vesselVisitId": "vv-123",
      "vesselId": "v-456",
      "originalDockId": "dock-1",
      "newDockId": "dock-2"
    }
  ],
  "officerId": "officer-001"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Successfully applied 3 reassignments",
  "reassignmentsApplied": 3,
  "timestamp": "2025-01-15T10:30:00Z",
  "officerId": "officer-001"
}
```

---

## Frontend UI

**Route**: `/dock-rebalancing`

**Access**: Port Authority Officer, Administrator

**Components**:
1. **Date Picker**: Select date for rebalancing
2. **Crane Toggle**: Option to consider crane availability
3. **Simulate Button**: Trigger rebalancing simulation
4. **Metrics Cards**: Display current vs proposed metrics
5. **Improvement Summary**: Show performance gains
6. **Reassignments Table**: List all vessel-dock changes
7. **Dock Assignments Tables**: Side-by-side comparison (current vs proposed)
8. **Apply Button**: Confirm and apply changes (with confirmation dialog)

**Dark Theme**: Fully compatible with existing dark mode

---

## Technical Details

### Backend Service (`RebalancingService.cs`)

**Key Methods**:
- `SimulateRebalancingAsync(date, considerCranes)`: Generates rebalancing proposal
- `ApplyRebalancingAsync(request)`: Applies reassignments with audit logs
- `BuildDockAssignments()`: Converts VesselVisits + Docks to assignment objects
- `GenerateProposedAssignments()`: Greedy algorithm for optimal distribution
- `CalculateMetrics()`: Compute performance metrics
- `CalculateImprovement()`: Compare current vs proposed metrics

**Capacity Estimation**:
Since `Dock` entity doesn't have explicit `Capacity` field, the service estimates it based on dock length:
```csharp
var estimatedCapacity = Math.Max(3, (int)(dock.Length / 100.0));
```
Example: 300m dock → capacity of 3 vessels

**Crane Detection**:
Counts fixed resources with type name containing "Crane":
```csharp
var craneCount = dock.FixedResources?.Count(r => 
    r.Type?.GetTypeName()?.Contains("Crane", StringComparison.OrdinalIgnoreCase) ?? false) ?? 0;
```

### Frontend Service (`rebalancingService.ts`)

**Axios Integration**:
- Uses bearer token authentication
- Converts date strings to JavaScript `Date` objects
- Error handling with user-friendly messages

### Entity Modifications

**VesselVisit.cs** (no changes needed):
- Already has `AssignDock(dock)` method for reassignment
- Already has `AddDecisionLog(log)` method for audit trail
- DecisionLog uses `VisitStatusEnum` - rebalancing logs use `Approved` status

---

## Acceptance Criteria Verification

✅ **AC1**: Port Authority Officer can trigger rebalancing for a specific date  
→ Date picker + "Simulate Rebalancing" button

✅ **AC2**: System analyzes current dock assignments and proposes optimized distribution  
→ Greedy algorithm considering utilization, delays, crane availability

✅ **AC3**: Rebalancing process applies only to approved Vessel Visits (cf. US 2.2.7)  
→ Filtered by `VisitStatus == Approved` in `GetApprovedVisitsForDateAsync()`

✅ **AC4**: System provides before/after comparison with metrics  
→ Side-by-side dock assignment tables + metrics cards

✅ **AC5**: Officer can review proposed changes before applying  
→ Simulation shows reassignments list + confirmation dialog

✅ **AC6**: Reassignments are logged with timestamp, officer ID, original/updated dock  
→ `DecisionLog` entries created with `DateTime.UtcNow`, `officerId`, dock change via `AssignDock()`

✅ **AC7**: System prevents rebalancing if no improvements found  
→ `isWorthwhile` check (delay reduction >5% OR variance improvement OR overload reduction)

---

## Testing Scenarios

### Test 1: Balanced Distribution (No Rebalancing Needed)
**Setup**:
- 3 docks with equal capacities
- 9 vessels evenly distributed (3 per dock)
- Low utilization variance

**Expected**:
- `needsRebalancing: false`
- `reason: "Current distribution is already optimal"`

### Test 2: Overloaded Dock
**Setup**:
- Dock A: 6 vessels (capacity 3) → overloaded
- Dock B: 1 vessel (capacity 3) → underutilized
- Dock C: 2 vessels (capacity 3)

**Expected**:
- `needsRebalancing: true`
- Reassignments move vessels from Dock A to B/C
- `overloadReduction > 0`
- `delayReduction > 0`

### Test 3: Crane Availability Impact
**Setup**:
- Dock A: 2 cranes, low utilization
- Dock B: 0 cranes, high utilization
- `considerCraneAvailability: true`

**Expected**:
- Vessels reassigned to Dock A (more cranes)
- Better delay reduction

### Test 4: Apply Rebalancing
**Setup**:
- Simulate rebalancing (3 reassignments)
- Call `/apply` with officerId

**Expected**:
- 3 VesselVisits updated with new DockId
- 3 DecisionLog entries created
- `success: true, reassignmentsApplied: 3`

---

## Future Enhancements

1. **Advanced Algorithms**:
   - Implement genetic algorithm for larger vessel counts
   - Consider vessel priority/urgency
   - Account for tidal windows

2. **Constraints**:
   - Respect vessel type compatibility with dock
   - Enforce draft restrictions (MaxDraft)
   - Consider storage area proximity

3. **Real-time Updates**:
   - WebSocket notifications when new vessels are approved
   - Auto-rebalancing triggers

4. **Historical Analysis**:
   - Track rebalancing effectiveness over time
   - ML-based predictions for optimal distributions

---

## Related User Stories

- **US 2.2.7**: Vessel Visit Notifications (provides approved visits for rebalancing)
- **US 2.2.3**: Docks Management (dock configuration)
- **US 3.4.1**: Vessel Scheduling (related but different - scheduling is for resource allocation, rebalancing is for dock optimization)

---

## Notes

- Rebalancing is a **planning activity** (occurs before execution)
- Does NOT modify scheduling assignments (handled by US 3.4.1)
- Uses **greedy algorithm** for simplicity (fast, deterministic)
- Audit trail uses `DecisionLog` with `Approved` status (not ideal semantically but required by current schema)
- Dock capacity estimation may need refinement based on real-world data

---

**Implementation by**: GitHub Copilot (Agent)  
**Review status**: Pending user validation
