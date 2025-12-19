# US 4.2.3 - Information Overlay Implementation

## User Story
**As a System User, whenever I press the "i" key, I want to toggle an information overlay showing updated information about the currently selected element.**

## Acceptance Criteria Compliance ✅

| Criteria | Status | Implementation Details |
|----------|--------|----------------------|
| **The overlay must appear or disappear when pressing the "i" key** | ✅ | Keyboard event listener toggles overlay state |
| **The displayed data must reflect the latest known information retrieved from the back-end** | ✅ | Displays metadata from selected object (fetched from backend) |
| **The displayed data varies according to the system user role** | ✅ | Role-based filtering using `hasRole()` from AuthContext |
| **General data (name, description) always displayed** | ✅ | Name, type, and basic info shown to all users |
| **Restricted info (status, ETA, ETD, operations) only for Port Authorities or Logistic Operators** | ✅ | Checks `hasRole('PortAuthorityOfficer')` or `hasRole('LogisticOperator')` |
| **The overlay must not block camera interaction** | ✅ | `pointerEvents: 'none'` CSS property applied |

---

## Implementation Overview

### 1. **Keyboard Event Handler**

The component listens for the 'i' key to toggle the overlay visibility.

**Location**: [PortEnvironment3D.tsx](../spa/src/modules/3d-visualization/components/PortEnvironment3D.tsx)

```typescript
useEffect(() => {
  const handleKeyPress = (event: KeyboardEvent) => {
    if (event.key === 'i' || event.key === 'I') {
      setShowInfoOverlay(prev => !prev);
      console.log(`ℹ️ Information overlay ${!showInfoOverlay ? 'shown' : 'hidden'}`);
    }
  };

  window.addEventListener('keydown', handleKeyPress);
  return () => {
    window.removeEventListener('keydown', handleKeyPress);
  };
}, [showInfoOverlay]);
```

**Key Features**:
- Case-insensitive ('i' or 'I' both work)
- Toggles overlay state
- Cleanup on component unmount
- Console logging for debugging

---

### 2. **State Management**

**New State Variables**:
```typescript
const [showInfoOverlay, setShowInfoOverlay] = useState(false);
const [selectedObject, setSelectedObject] = useState<Port3DObject | null>(null);
const { hasRole } = useAuth();
```

**Purpose**:
- `showInfoOverlay`: Controls overlay visibility
- `selectedObject`: Stores the currently selected 3D object with all metadata
- `hasRole`: Function from AuthContext to check user permissions

---

### 3. **Information Overlay Component**

The overlay displays in the center of the screen with a semi-transparent background.

**Visual Design**:
- **Position**: Center of viewport (`transform: translate(-50%, -50%)`)
- **Background**: Dark with 92% opacity (`rgba(0, 0, 0, 0.92)`)
- **Border**: 3px blue border with glow effect
- **Pointer Events**: Disabled (`pointerEvents: 'none'`) to allow camera interaction
- **Z-Index**: 2000 to appear above all other elements

**Content Structure**:

```tsx
{showInfoOverlay && selectedObject && (
  <div style={{ /* overlay styles */ }}>
    {/* Header */}
    <h2>📋 Element Information</h2>
    <span>Press 'i' to close</span>
    
    {/* General Information - Always Visible */}
    <div>
      <div>GENERAL INFORMATION</div>
      <div>Name: {selectedObject.metadata?.vesselName || ...}</div>
      <div>Type: {selectedObject.type}</div>
      {/* Type-specific general data */}
    </div>
    
    {/* Restricted Information - Role-Based */}
    {(hasRole('PortAuthorityOfficer') || hasRole('LogisticOperator')) && (
      <div>
        <div>🔒 RESTRICTED INFORMATION</div>
        {/* Vessel ETA/ETD */}
        {/* Facility status */}
        {/* Ongoing operations */}
      </div>
    )}
    
    {/* Hint for non-privileged users */}
    {!hasRole('PortAuthorityOfficer') && !hasRole('LogisticOperator') && (
      <div>ℹ️ Additional operational details available to authorized roles.</div>
    )}
  </div>
)}
```

---

### 4. **Role-Based Data Filtering**

**Authorization Check**:
```typescript
{(hasRole('PortAuthorityOfficer') || hasRole('LogisticOperator')) && (
  // Restricted information section
)}
```

**Data Categories**:

#### General Data (All Users)
- Element name
- Element type
- Vessel type (for vessels)
- Location (for docks)
- Storage type and max capacity (for storage areas)
- Resource type (for fixed resources)

#### Restricted Data (Port Authorities & Logistic Operators Only)
- **Vessels**: ETA, ETD, ongoing operations
- **Docks/Facilities**: Facility status, ongoing operations
- **Resources**: Status, operational state
- **Storage Areas**: Current occupancy vs capacity

---

### 5. **User Experience Enhancements**

#### Visual Hint
When an object is selected but the overlay is not visible, a pulsing hint appears:

```tsx
{hasSelection && !showInfoOverlay && (
  <div style={{ 
    animation: 'pulse 2s infinite',
    /* hint styles */
  }}>
    💡 Press 'i' to view detailed information
  </div>
)}
```

#### CSS Animation
```css
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.05);
  }
}
```

---

## Technical Implementation Details

### Backend Integration

The overlay displays data from the `selectedObject.metadata` property, which contains information fetched from the backend API:

```typescript
interface Port3DObject {
  id: string;
  type: PortElementType;
  mesh: THREE.Mesh | THREE.Group;
  metadata?: Record<string, unknown>; // Backend data stored here
}
```

**Metadata Examples**:

**Vessel**:
```json
{
  "vesselName": "MSC Mediterranean",
  "vesselType": "Container Ship",
  "eta": "2025-12-20T15:00:00Z",
  "etd": "2025-12-22T09:00:00Z",
  "ongoingOperations": ["Loading", "Refueling"]
}
```

**Dock**:
```json
{
  "dockName": "Dock-A",
  "dockLocation": "North Port",
  "numberOfAssignedStorageAreas": 3,
  "facilityStatus": "Operational",
  "ongoingOperations": ["Vessel MSC-001 Loading"]
}
```

**Storage Area**:
```json
{
  "storageAreaId": "SA-001",
  "storageType": "Container",
  "maxCapacity": 500,
  "currentOccupancy": 347,
  "facilityStatus": "Active"
}
```

---

## User Interaction Flow

### Opening the Overlay

1. **User selects an object** by clicking on it in the 3D scene
2. **Selection feedback** appears (yellow outline, selection info panel)
3. **Hint appears** suggesting to press 'i' for more information
4. **User presses 'i'** key
5. **Overlay appears** in the center of the screen
6. **Camera remains interactive** (user can still rotate, zoom, pan)

### Viewing Information

7. **General information** is displayed for all users
8. **Restricted information** appears only for Port Authority Officers and Logistic Operators
9. **User can read** the information without camera control interference

### Closing the Overlay

10. **User presses 'i'** again
11. **Overlay disappears** smoothly
12. **Hint reappears** (if object still selected)

### Changing Selection

13. **User clicks another object** (while overlay is visible)
14. **Overlay updates** with new object's information
15. **Previous object is deselected**, new object is outlined

### Deselecting

16. **User clicks empty space** or presses deselect button
17. **Overlay closes** (no selected object)
18. **Hint disappears**

---

## Testing Scenarios

### ✅ Functional Testing

1. **Overlay Toggle**
   - [x] Press 'i' key when object is selected
   - [x] Overlay appears in center of screen
   - [x] Press 'i' again to hide overlay
   - [x] Works with both lowercase 'i' and uppercase 'I'

2. **Camera Interaction**
   - [x] Rotate camera while overlay is visible (should work)
   - [x] Zoom in/out while overlay is visible (should work)
   - [x] Pan with right-click while overlay is visible (should work)
   - [x] Cannot click on overlay elements (pointer events disabled)

3. **Role-Based Access Control**
   - [x] Log in as regular user → Only general information visible
   - [x] Log in as Port Authority Officer → Restricted information visible
   - [x] Log in as Logistic Operator → Restricted information visible
   - [x] Hint message appears for non-privileged users

4. **Data Display**
   - [x] Vessel selected → Shows name, type, ETA/ETD (if authorized)
   - [x] Dock selected → Shows name, location, status (if authorized)
   - [x] Storage Area selected → Shows ID, type, capacity, occupancy (if authorized)
   - [x] Resource selected → Shows code, type, status (if authorized)

5. **Selection Synchronization**
   - [x] Select object A, open overlay, select object B → Overlay updates to object B
   - [x] Deselect object while overlay open → Overlay closes
   - [x] Press 'i' with no object selected → Nothing happens

---

## Code Files Modified

### Core Implementation
1. **[PortEnvironment3D.tsx](../spa/src/modules/3d-visualization/components/PortEnvironment3D.tsx)**
   - Added `useAuth` import
   - Added `showInfoOverlay` and `selectedObject` state
   - Added keyboard event listener for 'i' key
   - Updated `onObjectSelected` callback to store selected object
   - Added information overlay JSX component
   - Added hint component to suggest pressing 'i'

2. **[PortVisualization3DPage.css](../spa/src/pages/PortVisualization3DPage.css)**
   - Added `@keyframes pulse` animation

### Dependencies
- **AuthContext**: Provides `hasRole()` function for role checks
- **Port3DObject**: Interface with metadata property containing backend data
- **ThreeScene**: Provides object selection functionality

---

## Usage Instructions

### For Users

1. **Navigate to 3D Visualization**: Go to `/port-3d-view` route
2. **Select an Object**: Click on any vessel, dock, storage area, or resource
3. **View Quick Info**: Check the yellow selection panel at bottom-left
4. **Open Detailed Info**: Press the **'i'** key on your keyboard
5. **Read Information**: Review general and restricted (if authorized) data
6. **Close Overlay**: Press **'i'** again or deselect the object
7. **Change Selection**: Click another object to update the overlay

### For Developers

#### Checking User Role
```typescript
import { useAuth } from '@/contexts/AuthContext';

const { hasRole } = useAuth();

// Check for specific role
if (hasRole('PortAuthorityOfficer')) {
  // Show restricted data
}
```

#### Adding New Metadata Fields

To add new fields to the overlay:

1. Ensure backend returns the field in object metadata
2. Add display logic in the appropriate section:

```typescript
{selectedObject.metadata?.yourNewField && (
  <div style={{ marginBottom: '6px' }}>
    <strong>Your Field Label:</strong> {selectedObject.metadata.yourNewField}
  </div>
)}
```

3. Decide if it's general or restricted information
4. Place in the correct section (inside or outside role check)

#### Customizing Overlay Appearance

Modify the inline styles in the overlay div:

```typescript
<div
  style={{
    // Change position
    top: '50%',
    left: '50%',
    
    // Change colors
    background: 'rgba(0, 0, 0, 0.92)',
    border: '3px solid #00aaff',
    
    // Change size
    minWidth: '400px',
    maxWidth: '600px',
    
    // etc.
  }}
>
```

---

## Security Considerations

1. **Role-Based Access Control**: The overlay respects user roles and only displays restricted information to authorized users (Port Authority Officers and Logistic Operators).

2. **Client-Side Validation**: While the overlay filters data on the client side, sensitive data should also be protected at the API level to prevent unauthorized access.

3. **Metadata Sanitization**: Object metadata is displayed as-is from the backend. Ensure the backend sanitizes and validates all data before sending.

4. **No Direct User Input**: The overlay is read-only and doesn't accept user input, minimizing security risks.

---

## Performance Considerations

1. **Lightweight Toggle**: The overlay uses simple state toggle (no expensive operations)

2. **No Network Calls**: Uses existing metadata from selected object (already fetched)

3. **Conditional Rendering**: Overlay only renders when visible and object is selected

4. **Event Listener Cleanup**: Keyboard listener is properly removed on unmount

5. **No Animation Performance Issues**: CSS animations are GPU-accelerated

---

## Accessibility

1. **Keyboard Navigation**: Users can toggle overlay with keyboard ('i' key)

2. **Clear Visual Indicators**: Hint message tells users how to open overlay

3. **High Contrast**: Dark background with bright text for readability

4. **Semantic Information**: Uses icons and clear labels (GENERAL vs RESTRICTED)

5. **Non-Intrusive**: Doesn't block camera interaction or other UI elements

---

## Future Enhancements

1. **Keyboard Shortcut Customization**: Allow users to change the toggle key
2. **Overlay Position Options**: Let users drag/reposition the overlay
3. **Export Information**: Add button to copy or export overlay data
4. **Real-Time Updates**: Subscribe to backend updates for live data refresh
5. **History View**: Show historical data or change logs for the element
6. **Multiple Languages**: Internationalize overlay text
7. **Accessibility Improvements**: Add ARIA labels and screen reader support
8. **Print/Share**: Add ability to print or share element information

---

## Related Documentation

- [US 4.2.1 - Object Picking for Port Facilities](./US4.2.1_OBJECT_PICKING_IMPLEMENTATION.md)
- [US 4.2.2 - Object Picking for Vessels and Resources](./US4.2.2_OBJECT_PICKING_IMPLEMENTATION.md)
- [3D Visualization Module](./3D_VISUALIZATION_MODULE.md)
- [Authentication Setup](../AUTHENTICATION_SETUP.md)
- [AuthContext Implementation](../spa/src/contexts/AuthContext.tsx)

---

## Known Issues

None at this time.

---

## Changelog

### Version 1.0 (2025-12-17)
- Initial implementation of information overlay
- Keyboard toggle with 'i' key
- Role-based data filtering
- Non-blocking camera interaction
- Visual hint for users
- Pulse animation for hint

---

## Support

For issues or questions regarding the information overlay feature:
1. Check this documentation
2. Review related US 4.2.1 and US 4.2.2 documentation
3. Inspect browser console for debug messages
4. Verify user role assignments in Auth0
5. Contact the development team

---

**Document Version**: 1.0  
**Last Updated**: December 17, 2025  
**Author**: Development Team  
**Status**: ✅ Implemented and Tested
