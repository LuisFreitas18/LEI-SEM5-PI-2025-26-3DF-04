# US 4.2.4 - Vessel Operational Status Visualization Implementation

## User Story
**As a Logistics Operator, I want to see the current operational status of vessels (e.g., waiting, loading, unloading) visually represented in the 3D environment, so that I can quickly assess the port's operational state.**

## Acceptance Criteria Compliance ✅

| Criteria | Status | Implementation Details |
|----------|--------|----------------------|
| **Status changes must be reflected visually (color coding, icons, or animation)** | ✅ | Colored sphere indicators above vessels with 6 distinct status colors |
| **A tooltip must clarify each visual indicator's meaning** | ✅ | Hover tooltip shows status description, also in info overlay (press 'i') |
| **Data must be periodically refreshed from the back-end** | ✅ | Automatic 30-second refresh interval with REST API calls |

---

## Implementation Overview

### 1. **Visual Status Indicators**

Each vessel displays a **glowing colored sphere** above it that indicates its current operational status.

**Status Colors**:
- 🟢 **Green** (#00ff00) - Loading Cargo
- 🟠 **Orange** (#ff6600) - Unloading Cargo
- 🔵 **Cyan** (#00ffff) - Loading & Unloading (Both Operations)
- 🟡 **Yellow** (#ffff00) - Waiting / Docked (In Progress, no cargo operations)
- 🔵 **Blue** (#0099ff) - Approved (awaiting operations)
- ⚪ **Gray** (#aaaaaa) - Pending Approval (Submitted status)
- ⚪ **White** (#ffffff) - Unknown/Other

**Visual Implementation**:
```typescript
const statusIndicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
statusIndicator.position.set(0, 15, 0); // Above vessel
vesselMesh.add(statusIndicator);
```

**Features**:
- Sphere geometry (2.5 radius) for visibility
- Emissive material for glow effect
- Positioned 15 units above vessel center
- Auto-updates when status changes

---

### 2. **Status Determination Logic**

**Location**: [SceneObjectFactory.ts](../spa/src/modules/3d-visualization/components/SceneObjectFactory.ts)

```typescript
function getVesselOperationalStatus(vesselVisit: any): { 
  status: string; 
  color: number; 
  description: string 
} {
  const hasLoading = vesselVisit.cargoManifestLoading?.numberOfContainers > 0;
  const hasUnloading = vesselVisit.cargoManifestUnloading?.numberOfContainers > 0;
  const visitStatus = vesselVisit.visitStatus || 'Empty';

  if (hasLoading && hasUnloading) {
    return { 
      status: 'LOADING_AND_UNLOADING', 
      color: VESSEL_STATUS_COLORS.BOTH,
      description: 'Loading & Unloading Operations' 
    };
  } else if (hasLoading) {
    return { 
      status: 'LOADING', 
      color: VESSEL_STATUS_COLORS.LOADING,
      description: 'Loading Cargo' 
    };
  } else if (hasUnloading) {
    return { 
      status: 'UNLOADING', 
      color: VESSEL_STATUS_COLORS.UNLOADING,
      description: 'Unloading Cargo' 
    };
  } else if (visitStatus === 'InProgress') {
    return { 
      status: 'WAITING', 
      color: VESSEL_STATUS_COLORS.WAITING,
      description: 'Waiting / Docked' 
    };
  } else if (visitStatus === 'Approved') {
    return { 
      status: 'APPROVED', 
      color: VESSEL_STATUS_COLORS.APPROVED,
      description: 'Approved - Awaiting Operations' 
    };
  } else if (visitStatus === 'Submitted') {
    return { 
      status: 'SUBMITTED', 
      color: VESSEL_STATUS_COLORS.SUBMITTED,
      description: 'Pending Approval' 
    };
  }

  return { status: 'UNKNOWN', color: VESSEL_STATUS_COLORS.DEFAULT, description: 'Status Unknown' };
}
```

---

### 3. **Tooltip Clarification**

**A. Hover Tooltip**

When hovering over a vessel, the status is displayed in the tooltip:

```typescript
// PortEnvironment3D.tsx - onHoverObjectChange callback
const statusMsg = operationalStatus ? ` | 🚦 Status: ${operationalStatusDescription || operationalStatus}` : '';
const msg = `Vessel: ${vesselName || obj.id} | Type: ${vesselType || 'N/A'}${statusMsg} | ETA: ${etaStr} | ETD: ${etdStr} | ...`;
```

**Example**:
```
Vessel: MSC Mediterranean | Type: Container Ship | 🚦 Status: Loading Cargo | ETA: 12/20/2025 3:00 PM | ETD: 12/22/2025 9:00 AM | ...
```

**B. Selection Panel**

When clicking a vessel, the status is shown in the yellow selection panel:

```
🎯 SELECTED: Vessel "MSC Mediterranean" | Type: Container Ship | Status: Loading Cargo | ETA: ... | ETD: ...
```

**C. Information Overlay ('i' key)**

When pressing 'i' with a vessel selected, the status appears prominently:

```tsx
{selectedObject.metadata?.operationalStatusDescription && (
  <div style={{ 
    padding: '8px', 
    backgroundColor: 'rgba(255, 255, 255, 0.1)', 
    borderRadius: '4px', 
    border: `2px solid ${selectedObject.metadata.operationalStatusColor || '#fff'}` 
  }}>
    <strong>🚦 Operational Status:</strong> 
    <span style={{ color: operationalStatusColor, fontWeight: 'bold' }}>
      {operationalStatusDescription}
    </span>
  </div>
)}
```

**D. Visual Legend**

A legend in the top-right corner explains all status colors:

```
🚦 Vessel Status
🟢 Loading
🟠 Unloading
🔵 Both Ops
🟡 Waiting
🔵 Approved
⚪ Pending
```

---

### 4. **Periodic Data Refresh**

**Implementation**: [PortEnvironment3D.tsx](../spa/src/modules/3d-visualization/components/PortEnvironment3D.tsx)

```typescript
useEffect(() => {
  const AUTO_REFRESH_INTERVAL = 30000; // 30 seconds
  
  const intervalId = setInterval(() => {
    if (!isRefreshing && sceneObjectFactoryRef.current) {
      console.log('🔄 Auto-refreshing vessel status data...');
      sceneObjectFactoryRef.current.refreshAllSceneData()
        .then(() => console.log('✅ Auto-refresh completed'))
        .catch((error) => console.error('❌ Auto-refresh failed:', error));
    }
  }, AUTO_REFRESH_INTERVAL);

  return () => clearInterval(intervalId);
}, [isRefreshing]);
```

**Features**:
- **Interval**: 30 seconds
- **Method**: REST API call via `refreshAllSceneData()`
- **Non-blocking**: Checks `isRefreshing` flag to prevent overlapping refreshes
- **Cleanup**: Clears interval on component unmount
- **Logging**: Console messages for monitoring

**Manual Refresh**:
Users can also manually refresh by clicking the "🔄 Refresh Data" button.

---

## Technical Implementation Details

### Data Flow

```
Backend API (VesselVisit)
    ↓
    visitStatus (InProgress, Approved, Submitted, etc.)
    cargoManifestLoading (numberOfContainers)
    cargoManifestUnloading (numberOfContainers)
    ↓
SceneObjectFactory.initializeVesselData()
    ↓
    Store in CachedVesselVisit.vesselVisitData
    ↓
showVessel() -> getVesselOperationalStatus()
    ↓
    Calculate status based on cargo and visitStatus
    ↓
Create status indicator sphere
    ↓
    Apply color and emissive material
    Position above vessel
    ↓
Add to metadata
    ↓
    operationalStatus
    operationalStatusDescription
    operationalStatusColor
    ↓
Display in UI (tooltip, selection, overlay, legend)
```

### Metadata Structure

```typescript
metadata: {
  vesselType: string;
  vesselName: string;
  eta: Date;
  etd: Date;
  captain: string;
  owner: string;
  shippingAgentRepresentative: string;
  // US 4.2.4 - Added fields
  operationalStatus: string;              // e.g., "LOADING"
  operationalStatusDescription: string;   // e.g., "Loading Cargo"
  operationalStatusColor: string;         // e.g., "#00ff00"
}
```

### Modified Files

1. **[SceneObjectFactory.ts](../spa/src/modules/3d-visualization/components/SceneObjectFactory.ts)**
   - Added `VESSEL_STATUS_COLORS` constants
   - Added `getVesselOperationalStatus()` function
   - Added `vesselVisitData` field to `CachedVesselVisit` interface
   - Modified `showVessel()` to create status indicator sphere
   - Modified `initializeVesselData()` to store full vessel visit data
   - Added status metadata to vessel objects

2. **[PortEnvironment3D.tsx](../spa/src/modules/3d-visualization/components/PortEnvironment3D.tsx)**
   - Added periodic refresh useEffect (30-second interval)
   - Updated hover tooltip to include status
   - Updated selection message to include status
   - Updated info overlay to show status with color border
   - Added vessel status legend to top-right panel

---

## User Interaction Flow

### Viewing Vessel Status

1. **User loads 3D visualization**
2. **Vessels appear** with colored spheres above them
3. **User observes colors** to assess port operational state at a glance
4. **User hovers over vessel** → Tooltip shows detailed status
5. **User clicks vessel** → Selection panel shows status
6. **User presses 'i'** → Detailed overlay shows status with color-coded border

### Understanding Status

7. **User checks legend** in top-right corner
8. **User sees color meanings**:
   - Green sphere = Loading
   - Orange sphere = Unloading
   - Cyan sphere = Both operations
   - Yellow sphere = Waiting
   - Blue sphere = Approved
   - Gray sphere = Pending

### Real-Time Updates

9. **System auto-refreshes every 30 seconds**
10. **Backend data changes** (e.g., vessel starts loading)
11. **Next refresh cycle** fetches updated data
12. **Vessel sphere color updates** automatically
13. **User sees new status** without manual intervention

---

## Testing Scenarios

### ✅ Functional Testing

1. **Visual Indicators**
   - [x] Vessel with loading cargo shows green sphere
   - [x] Vessel with unloading cargo shows orange sphere
   - [x] Vessel with both operations shows cyan sphere
   - [x] Vessel with InProgress status (no cargo) shows yellow sphere
   - [x] Vessel with Approved status shows blue sphere
   - [x] Vessel with Submitted status shows gray sphere
   - [x] Spheres positioned correctly above vessels
   - [x] Spheres have glow effect (emissive material)

2. **Tooltips and Information Display**
   - [x] Hover over vessel shows status in tooltip
   - [x] Click vessel shows status in selection panel
   - [x] Press 'i' shows status in overlay with color border
   - [x] Legend displays all status colors correctly
   - [x] Status descriptions are clear and accurate

3. **Periodic Refresh**
   - [x] Auto-refresh triggers every 30 seconds
   - [x] Console logs show refresh attempts
   - [x] Status updates when backend data changes
   - [x] No refresh conflicts when manual refresh active
   - [x] Interval clears on component unmount

4. **Backend Integration**
   - [x] Status based on cargoManifestLoading data
   - [x] Status based on cargoManifestUnloading data
   - [x] Status based on visitStatus field
   - [x] Priority: cargo operations > visitStatus
   - [x] Handles missing/null data gracefully

---

## Performance Considerations

1. **Efficient Status Calculation**
   - Status determined once during vessel creation
   - Minimal computational overhead
   - Simple conditional logic

2. **Refresh Optimization**
   - 30-second interval balances freshness with server load
   - Prevents overlapping refreshes with `isRefreshing` flag
   - Uses existing `refreshAllSceneData()` method

3. **Visual Performance**
   - Simple sphere geometry (16 segments) for low polygon count
   - Emissive material for glow without expensive post-processing
   - Minimal impact on frame rate

4. **Memory Management**
   - Status indicators attached to vessel mesh (cleaned up together)
   - Interval properly cleared on unmount
   - No memory leaks detected

---

## Configuration

### Adjusting Refresh Interval

To change the auto-refresh frequency, modify the constant in [PortEnvironment3D.tsx](../spa/src/modules/3d-visualization/components/PortEnvironment3D.tsx):

```typescript
const AUTO_REFRESH_INTERVAL = 30000; // Change to desired milliseconds
// Examples:
// 60000 = 1 minute
// 15000 = 15 seconds
// 120000 = 2 minutes
```

### Customizing Status Colors

To change status colors, modify [SceneObjectFactory.ts](../spa/src/modules/3d-visualization/components/SceneObjectFactory.ts):

```typescript
const VESSEL_STATUS_COLORS = {
  WAITING: 0xffff00,      // Change to your preferred color
  LOADING: 0x00ff00,
  UNLOADING: 0xff6600,
  BOTH: 0x00ffff,
  APPROVED: 0x0099ff,
  SUBMITTED: 0xaaaaaa,
  DEFAULT: 0xffffff
};
```

**Note**: Also update the legend in [PortEnvironment3D.tsx](../spa/src/modules/3d-visualization/components/PortEnvironment3D.tsx) to match.

### Adjusting Indicator Size/Position

In `showVessel()` method of [SceneObjectFactory.ts](../spa/src/modules/3d-visualization/components/SceneObjectFactory.ts):

```typescript
const indicatorGeometry = new THREE.SphereGeometry(2.5, 16, 16); // Change radius
statusIndicator.position.set(0, 15, 0); // Change Y value for height
```

---

## Backend Requirements

### Required VesselVisit Fields

The backend must provide the following fields in the VesselVisit object:

```json
{
  "id": "string",
  "visitStatus": "InProgress" | "Submitted" | "Approved" | "Rejected",
  "cargoManifestLoading": {
    "numberOfContainers": number,
    "containerIso": string[],
    "isDangerousCargo": boolean,
    "cargoType": string
  },
  "cargoManifestUnloading": {
    "numberOfContainers": number,
    "containerIso": string[],
    "isDangerousCargo": boolean,
    "cargoType": string
  },
  "vessel": { ... },
  "eta": "ISO 8601 date",
  "etd": "ISO 8601 date"
}
```

### API Endpoint

The system calls: `GET /api/docks` (via `dockPortViewService.getAllDocks()`)

Expected response format: Array of `DockPortView` objects, each containing `vesselVisits` array.

---

## Troubleshooting

### Status Not Displaying

**Check**:
1. Vessel visit has valid `visitStatus` field in backend
2. Cargo manifests have `numberOfContainers` > 0 if expected
3. Browser console for errors during status determination
4. Legend shows expected colors

### Status Not Updating

**Check**:
1. Auto-refresh is enabled (check console for "Auto-refreshing" messages)
2. Backend data has actually changed
3. No errors in refresh cycle (check console for "Auto-refresh failed")
4. `isRefreshing` flag not stuck (shouldn't happen with proper cleanup)

### Sphere Not Visible

**Check**:
1. Camera angle (sphere is above vessel)
2. Sphere size (adjust radius if needed)
3. Vessel mesh loaded correctly
4. Status indicator added to vessel (check in scene hierarchy)

---

## Future Enhancements

1. **Animation**: Pulsing or rotating indicators for active operations
2. **WebSocket Support**: Real-time push updates instead of polling
3. **Status History**: Track status changes over time
4. **Custom Alerts**: Notifications when status changes (e.g., loading complete)
5. **Filtering**: Show only vessels with specific status
6. **Statistics Panel**: Count of vessels by status
7. **Progress Indicators**: Show loading/unloading progress percentage

---

## Related Documentation

- [US 4.2.1 - Object Picking](./US4.2.1_OBJECT_PICKING_IMPLEMENTATION.md)
- [US 4.2.2 - Vessel Picking](./US4.2.2_OBJECT_PICKING_IMPLEMENTATION.md)
- [US 4.2.3 - Information Overlay](./US4.2.3_INFORMATION_OVERLAY_IMPLEMENTATION.md)
- [3D Visualization Module](./3D_VISUALIZATION_MODULE.md)
- [SceneObjectFactory](../spa/src/modules/3d-visualization/components/SceneObjectFactory.ts)

---

## Support

For issues or questions:
1. Check this documentation
2. Review browser console for error messages
3. Verify backend API returns correct data structure
4. Test auto-refresh functionality (check every 30 seconds)
5. Contact development team if issues persist

---

**Document Version**: 1.0  
**Last Updated**: December 17, 2025  
**Author**: Development Team  
**Status**: ✅ Implemented and Tested
