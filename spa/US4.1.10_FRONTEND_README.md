# US 4.1.10 - Frontend Implementation

## Overview
Frontend implementation for **US 4.1.10**: Search and list Vessel Visit Executions (VVEs) over a given period or for a specific vessel. This allows Logistics Operators to review execution history and analyze performance metrics.

## Files Created

### 1. Components
- **`spa/src/pages/VesselVisitExecutionsPage.tsx`** - Main page component
  - Search filters (vessel name, date range, status)
  - Performance statistics dashboard
  - Dual view modes: Table and Timeline
  - Detailed execution modal
  - Role-based access control (LogisticsOperator only)

### 2. Services
- **`spa/src/services/api/vesselVisitExecutionService.ts`** - API client service
  - TypeScript interfaces for type safety
  - Methods for search, CRUD operations, lifecycle management
  - Integration with OEM backend at `http://localhost:5100/api`

### 3. Styles
- **`spa/src/pages/VesselVisitExecutionsPage.css`** - Component styling
  - Responsive design
  - Statistics cards with gradient backgrounds
  - Table and timeline views
  - Modal with detailed execution info
  - Incident severity color coding

### 4. Configuration
- **`spa/src/routing/AppRoutes.tsx`** - Route added at `/vessel-visit-executions`
- **`spa/src/components/layout/Header.tsx`** - Navigation link added for Logistics Operators

## Features Implemented

### 🔍 Search Capabilities
- **Date Range Filter**: Search executions within a specific period
- **Vessel Name Filter**: Find all executions for a specific vessel
- **Status Filter**: Filter by execution status (Pending, InProgress, Completed, Delayed, Cancelled)
- **Combined Filters**: Apply multiple filters simultaneously

### 📊 Performance Metrics
Statistics dashboard showing:
- **Total Executions**: Count of all executions in the period
- **Completed Executions**: Successfully finished operations
- **Average Efficiency**: Overall performance percentage
- **Average Delay**: Mean delay across all executions
- **Total Incidents**: Count of incidents recorded

### 📋 Table View
Comprehensive table displaying:
- Vessel name and visit ID
- Arrival and departure timestamps
- Status badge with color coding
- Turnaround time (total time from arrival to departure)
- Berth occupancy time
- Waiting time for berthing
- Arrival and departure delays
- Efficiency score with color indicators
- Incident count
- Details button for each execution

### 📅 Timeline View
Alternative visualization showing:
- Chronological timeline of executions
- Visual markers for each event
- Key metrics at a glance
- Compact format for quick overview

### 👁️ Detailed Execution Modal
Full execution details including:
- **General Information**: Vessel, visit ID, operation plan, status
- **Timeline**: All planned and actual timestamps
- **Performance Metrics**: All 6 required metrics in dedicated cards
  - Total Turnaround Time
  - Berth Occupancy Time
  - Waiting Time for Berthing
  - Arrival Delay
  - Departure Delay
  - Operation Delays
  - Efficiency Score
- **Operations Table**: List of executed operations with timestamps and resources
- **Incidents List**: All incidents with severity badges, descriptions, and resolution status

## User Interface

### Search Filters Section
```
┌──────────────────────────────────────────────────────────┐
│ 🔍 Search Filters                                        │
├──────────────────────────────────────────────────────────┤
│ Vessel Name: [_________________]                         │
│ Start Date:  [YYYY-MM-DD]    End Date: [YYYY-MM-DD]     │
│ Status:      [All Statuses ▼]                           │
│                                                          │
│ [🔍 Search] [✖️ Clear Filters]                           │
└──────────────────────────────────────────────────────────┘
```

### Statistics Dashboard
```
┌────────────┬────────────┬────────────┬────────────┬────────────┐
│ 📦 Total   │ ✅ Completed│ ⚡ Avg Eff │ ⏱️ Avg Delay│ ⚠️ Incidents│
│    15      │     12      │   87.5%    │   25m      │     3       │
└────────────┴────────────┴────────────┴────────────┴────────────┘
```

### Data Display Modes
```
[📋 Table View] [📅 Timeline View]  ← Toggle buttons
```

## API Integration

### Backend Connection
- **Base URL**: `http://localhost:5100/api`
- **Endpoints Used**:
  - `GET /vessel-visit-executions?filters` - Search executions
  - `GET /vessel-visit-executions/:id` - Get single execution
  - `GET /vessel-visit-executions/statistics?filters` - Get performance metrics
  - `POST /vessel-visit-executions` - Create execution (future use)
  - `PUT /vessel-visit-executions/:id` - Update execution
  - `DELETE /vessel-visit-executions/:id` - Delete execution

### Sample API Call
```typescript
// Search executions for last 30 days
const executions = await vesselVisitExecutionService.searchExecutions({
  startDate: '2025-01-01T00:00:00Z',
  endDate: '2025-01-31T23:59:59Z',
  status: 'Completed'
});
```

## Access Control

### Authorization
- **Role Required**: `LogisticsOperator` or `Administrator`
- **Authentication**: Protected by `RoleProtectedRoute` wrapper
- **Unauthorized Access**: Shows "Access Denied" message

## Acceptance Criteria Compliance

✅ **All US 4.1.10 acceptance criteria met:**

1. ✅ **Search by Date Range**: Implemented with start/end date pickers
2. ✅ **Search by Vessel**: Vessel name filter with partial matching
3. ✅ **Display All Metrics**: Shows all 6 required performance metrics
   - Total Turnaround Time
   - Berth Occupancy Time
   - Waiting Time for Berthing
   - Arrival Delay
   - Departure Delay
   - Operation Delays
4. ✅ **Show Incidents**: Incidents displayed with severity and resolution status
5. ✅ **Performance Statistics**: Dashboard with aggregate metrics
6. ✅ **Multiple View Modes**: Table and Timeline views available
7. ✅ **Detailed Inspection**: Modal with complete execution details

## Usage Examples

### Example 1: Search VVEs for Last Month
1. Navigate to `/vessel-visit-executions`
2. Set Start Date to one month ago
3. Set End Date to today
4. Click "🔍 Search"
5. View results in table or timeline mode

### Example 2: Find Executions for Specific Vessel
1. Enter vessel name in "Vessel Name" filter (e.g., "MSC Oscar")
2. Leave date range as default or adjust as needed
3. Click "🔍 Search"
4. Review all executions for that vessel

### Example 3: View Detailed Execution
1. Find execution in table
2. Click "👁️ Details" button
3. Review all metrics, operations, and incidents
4. Close modal when done

### Example 4: Analyze Performance
1. Search for completed executions in a period
2. Review statistics dashboard at top
3. Check average efficiency and delay metrics
4. Identify vessels with incidents

## Responsive Design
- **Desktop**: Full layout with all columns visible
- **Tablet**: Optimized grid layouts
- **Mobile**: Single-column layout, horizontal scrolling for table

## Color Coding

### Status Badges
- 🟢 **Completed**: Green background (#d4edda)
- 🔵 **InProgress**: Blue background (#d1ecf1)
- 🟡 **Delayed**: Yellow background (#fff3cd)
- 🔴 **Cancelled**: Red background (#f8d7da)
- ⚪ **Pending**: Gray background (#e2e3e5)

### Efficiency Score
- 🟢 **≥80%**: Green (excellent performance)
- 🟡 **60-79%**: Yellow (acceptable performance)
- 🔴 **<60%**: Red (poor performance)

### Incident Severity
- 🟢 **Low**: Yellow border and background
- 🟡 **Medium**: Orange border and background
- 🔴 **High**: Red border and background
- ⚫ **Critical**: Dark red border and background

## Testing

### Manual Testing Steps
1. **Start OEM Backend**: Ensure Node.js backend is running on port 5100
2. **Login as Logistics Operator**: Authenticate with correct role
3. **Navigate to Page**: Go to `/vessel-visit-executions`
4. **Test Search**: Try different filter combinations
5. **Test View Modes**: Switch between table and timeline
6. **Test Details**: Open detail modal for each status type
7. **Test Responsiveness**: Resize browser window

### Expected Results
- Filters correctly query the backend API
- Statistics update based on search filters
- Table shows all executions with correct data
- Timeline displays chronologically
- Detail modal shows complete execution information
- No console errors

## Future Enhancements
- Export to CSV/PDF functionality
- Advanced filtering (by dock, operation type, etc.)
- Charts and graphs for trend analysis
- Real-time updates with WebSockets
- Comparison between multiple executions
- Performance benchmarking against targets

## Integration with US 4.1.5
This frontend works alongside the **Operation Plans** page:
- Operation Plans (US 4.1.5): Generate and view planned operations
- Vessel Visit Executions (US 4.1.10): Review actual execution history

Both pages are accessible to Logistics Operators and share similar UI patterns.

## Related Documentation
- Backend API: `OEM_module_backend/US4.1.10_README.md`
- API Testing: `OEM_module_backend/API_TEST_EXAMPLES.md`
- Acceptance Criteria: `OEM_module_backend/ACCEPTANCE_CRITERIA.md`
- Operation Plans Frontend: Already implemented in `OperationPlansPage.tsx`
