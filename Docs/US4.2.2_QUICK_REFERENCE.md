# US 4.2.2 - Quick Reference Guide

## Object Picking for Vessels and Operational Resources

### Quick Start

**To select a vessel or resource:**
1. Navigate to `/port-3d-view` in the application
2. Left-click on any vessel, crane, or operational resource in the 3D scene
3. Watch the camera smoothly focus on the selected object
4. View detailed information in the yellow selection panel (bottom-left)

**To deselect:**
- Click on empty space in the scene, OR
- Click the "✖ Deselect" button in the selection panel

---

## Supported Entity Types

| Entity Type | What You Can Select | Information Displayed |
|-------------|-------------------|---------------------|
| **Vessels** 🚢 | Ships, tankers, cargo vessels | Name, Type, ETA, ETD, Captain, Owner |
| **Fixed Resources** 🏗️ | Cranes, loaders, equipment | Resource Type, Code, Status, Description |
| **Docks** 🛳️ | Berthing locations | Name, Location, Storage Areas, Length |
| **Storage Areas** 📦 | Container zones | ID, Type, Capacity, Occupancy |

---

## Visual Feedback

### When you select an object:
- ✨ **Yellow outline** appears around the selected object
- 🎥 **Camera smoothly moves** to focus on the object center (1-second animation)
- 📊 **Selection panel** updates with detailed information (bottom-left corner)
- 🖥️ **Console logs** the selection for debugging

### Selection Panel States:
- **Gray background**: No object selected
- **Yellow background**: Object selected with detailed info
- **Deselect button**: Appears when an object is selected

---

## Camera Movement

The camera automatically focuses on the selected object with these characteristics:
- **Duration**: 1 second smooth transition
- **Movement**: Horizontal repositioning to center the object
- **Distance**: Maintains current zoom level (doesn't zoom in/out)
- **Easing**: Ease-in-out for natural motion
- **Non-blocking**: You can still interact during animation

---

## User Interface Elements

### Selection Info Panel (Bottom-Left)
**Location**: Bottom-left corner of the viewport  
**Appearance**: Yellow background with gold border when active  
**Content**: 
- Entity type and identifier
- Relevant metadata (varies by type)
- Deselect button

**Example Messages:**
```
🎯 SELECTED: Vessel "MSC Mediterranean" | Type: Container Ship | ETA: 12/15/2025 3:00 PM | ETD: 12/16/2025 8:00 AM

🎯 SELECTED: Resource "CRANE-A1" | Type: GANTRY_CRANE | Status: ACTIVE

🎯 SELECTED: Dock "Dock-A" | Location: North Port | Storage Areas: 3

🎯 SELECTED: Storage Area "SA-001" | Type: Container | Capacity: 500 TEU
```

### Hover Info Panel (Top-Left)
Shows information when hovering over objects (without clicking):
- Vessel details: Name, Type, ETA, ETD, Captain, Owner
- Resource details: Type, Code, Status
- Dock details: Name, Location, Storage Areas
- Storage details: ID, Type, Capacity, Occupancy

### Legend (Top-Right)
Shows color coding for different entity types:
- Gray: Docks
- Brown: Vessels
- Red with border: Storage Areas
- Cyan: Water

### Controls Info (Top-Left)
```
Rodar: Arrastar mouse | Zoom: Scroll | Pan: Botão direito
✨ Clique em objetos para selecionar | Clique no vazio ou botão para deselecionar
```

---

## Keyboard & Mouse Controls

| Action | Control | Description |
|--------|---------|-------------|
| **Select** | Left-click | Select vessel or resource |
| **Deselect** | Left-click (empty space) | Clear selection |
| **Rotate View** | Left-drag | Orbit around scene |
| **Zoom** | Scroll wheel | Zoom in/out |
| **Pan** | Right-drag | Move camera horizontally |
| **Hover Info** | Mouse over | Show object details |

---

## Integration with Existing Features

### Time Slider
- Selected objects remain selected when time changes
- Vessel visibility updates based on time
- Selection persists during time navigation

### Data Refresh
- Selection is cleared when refreshing scene data
- Prevents stale object references
- Automatic re-initialization after refresh

### Camera Controls
- Selection works seamlessly with OrbitControls
- Can rotate/zoom/pan while object is selected
- Selection outline follows object position

---

## Common Use Cases

### 1. Inspect Vessel Schedule
**Scenario**: Check when a specific vessel arrives and departs
**Steps**:
1. Click on the vessel in the 3D scene
2. Read ETA and ETD from the selection panel
3. Note captain and owner information
4. Deselect or click another vessel

### 2. Monitor Crane Status
**Scenario**: Check if a crane is available for operations
**Steps**:
1. Click on the crane (fixed resource)
2. Check the status field (ACTIVE, IDLE, MAINTENANCE)
3. Note the resource code for reference
4. Deselect when done

### 3. Review Dock Capacity
**Scenario**: See how many storage areas are assigned to a dock
**Steps**:
1. Click on the dock area
2. Check the number of assigned storage areas
3. Note the dock location and length
4. Deselect or select a storage area for more details

### 4. Check Storage Utilization
**Scenario**: Verify available space in a storage area
**Steps**:
1. Click on the storage area
2. Compare current occupancy vs max capacity
3. Note the storage type (Container, Bulk, etc.)
4. Deselect when done

---

## Troubleshooting

### Object not selecting
**Problem**: Click doesn't select the object  
**Solutions**:
- Ensure you're clicking directly on the 3D model, not near it
- Check that the object type is selectable (vessels, cranes, docks, storage areas)
- Background elements (water, sky) are not selectable by design

### Outline not visible
**Problem**: Yellow outline doesn't appear  
**Solutions**:
- Check console for errors
- Verify object has proper geometry
- Some graphics cards may not render thick lines well

### Camera doesn't move
**Problem**: Camera stays in place after selection  
**Solutions**:
- Object may already be centered in view
- Check OrbitControls are enabled
- Wait for the 1-second animation to complete

### Selection panel stuck
**Problem**: Selection info doesn't update  
**Solutions**:
- Click the deselect button
- Click on empty space to reset
- Refresh the scene data

---

## Performance Tips

### Optimal Performance
- ✅ Click only when needed (raycasting is on-demand)
- ✅ Deselect objects when done inspecting
- ✅ Use hover for quick info, click for detailed info

### What NOT to Do
- ❌ Don't rapid-click repeatedly (wait for selection to complete)
- ❌ Don't select objects while animating (wait for camera to settle)

---

## Developer Notes

### Listening to Selection Events

```typescript
<PortEnvironment3D 
  onHoverInfoChange={(info) => console.log('Hover:', info)}
/>

// In ThreeScene
<ThreeScene
  onObjectSelected={(obj) => {
    if (obj) {
      console.log('Selected:', obj.id, obj.type, obj.metadata);
    } else {
      console.log('Deselected');
    }
  }}
/>
```

### Adding New Selectable Types

To make a new entity type selectable, add it to the condition in `handlePointerClick`:

```typescript
if (portObj.type === PortElementType.DOCK || 
    portObj.type === PortElementType.STORAGE_AREA || 
    portObj.type === PortElementType.VESSEL ||
    portObj.type === PortElementType.FIXED_RESOURCE ||
    portObj.type === PortElementType.YOUR_NEW_TYPE) {
  // Selection logic
}
```

Then add display logic in `PortEnvironment3D.tsx`:

```typescript
if (obj.type === PortElementType.YOUR_NEW_TYPE) {
  const { field1, field2 } = obj.metadata || {};
  msg = `🎯 SELECTED: YourType "${field1}" | Field2: ${field2}`;
}
```

---

## API Reference

### Port3DObject Interface
```typescript
interface Port3DObject {
  id: string;              // Unique identifier
  type: PortElementType;   // Entity type (VESSEL, FIXED_RESOURCE, etc.)
  mesh: THREE.Mesh | THREE.Group; // 3D mesh reference
  metadata?: Record<string, unknown>; // Additional data
}
```

### PortElementType Enum
```typescript
enum PortElementType {
  VESSEL = 'VESSEL',
  FIXED_RESOURCE = 'FIXED_RESOURCE',
  DOCK = 'DOCK',
  STORAGE_AREA = 'STORAGE_AREA',
  // ... other types
}
```

### Metadata Fields by Type

**Vessel**:
- `vesselName`: string
- `vesselType`: string
- `eta`: Date | string
- `etd`: Date | string
- `captain`: string
- `owner`: string

**Fixed Resource**:
- `resourceType`: string (CRANE, LOADER, etc.)
- `resourceCode`: string
- `status`: string (ACTIVE, IDLE, MAINTENANCE)
- `description`: string

**Dock**:
- `dockName`: string
- `dockLocation`: string
- `numberOfAssignedStorageAreas`: number
- `numberOfAssignedFixedResources`: number
- `dockLength`: number

**Storage Area**:
- `storageAreaId`: string
- `storageType`: string
- `maxCapacity`: number (in TEU)
- `currentOccupancy`: number (in TEU)

---

## Related Documentation

- [US 4.2.2 - Full Implementation Guide](./US4.2.2_OBJECT_PICKING_IMPLEMENTATION.md)
- [US 4.2.1 - Object Picking for Port Facilities](./US4.2.1_OBJECT_PICKING_IMPLEMENTATION.md)
- [3D Visualization Module](./3D_VISUALIZATION_MODULE.md)
- [3D Visualization Quick Start](./3D_VISUALIZATION_QUICK_START.md)

---

## Quick Command Reference

```bash
# Navigate to 3D visualization
Browser: http://localhost:5173/port-3d-view

# Build and run (from spa folder)
npm install
npm run dev

# Test object picking
1. Load 3D scene
2. Click on vessel or resource
3. Verify yellow outline and info panel
4. Click empty space to deselect
```

---

## Support

For issues or questions:
1. Check the console for error messages
2. Verify all entity types have proper metadata
3. Review the full implementation guide
4. Check the 3D Visualization troubleshooting guide

---

**Last Updated**: December 17, 2025  
**Version**: 1.0  
**Status**: ✅ Production Ready
