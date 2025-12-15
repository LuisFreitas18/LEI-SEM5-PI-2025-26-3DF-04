# US 4.2.1 - Object Picking Implementation

## User Story
**As a System User, I want to select a port facility by left-clicking on its 3D representation (object picking), so that the camera repositions horizontally to center the selected facility.**

## Acceptance Criteria Compliance ✅

| Criteria | Status | Implementation Details |
|----------|--------|----------------------|
| **Object picking must detect mouse interactions with 3D models** | ✅ | Raycasting implemented with click event handlers |
| **Object picking must support multiple entity types** | ✅ | Supports DOCK, STORAGE_AREA, VESSEL, FIXED_RESOURCE |
| **Camera must move horizontally to focus on facility's center** | ✅ | Smooth camera animation preserving Y-axis height |
| **Visual feedback must confirm selection** | ✅ | Yellow outline/highlight on selected objects |

---

## Implementation Overview

### 1. **Object Picking System**

The object picking feature uses Three.js raycasting to detect mouse clicks on 3D objects in the scene.

#### Key Components Modified:
- **ThreeScene.tsx**: Core raycasting and click handling logic
- **PortEnvironment3D.tsx**: Selection info display and user feedback
- **ObjectManager.ts**: Already had mesh-to-object mapping for raycasting

### 2. **Technical Implementation**

#### A. Raycasting for Click Detection

**Location**: [ThreeScene.tsx](../spa/src/modules/3d-visualization/components/ThreeScene.tsx)

```typescript
const handlePointerClick = (event: MouseEvent) => {
  // Calculate normalized device coordinates
  const rect = rendererRef.current.domElement.getBoundingClientRect();
  pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  // Perform raycasting
  raycasterRef.current.setFromCamera(pointerRef.current, cameraRef.current);
  const intersects = raycasterRef.current.intersectObjects(sceneRef.current.children, true);
  
  // Find the first intersected object that's managed by ObjectManager
  const hit = intersects.find((i) => objectManager.getObjectByMesh(i.object));
}
```

#### B. Supported Entity Types

The system supports clicking on:
- **Docks** (`PortElementType.DOCK`)
- **Storage Areas** (`PortElementType.STORAGE_AREA`)
- **Vessels** (`PortElementType.VESSEL`)
- **Fixed Resources** (`PortElementType.FIXED_RESOURCE`)

Other types (water, ground, background) are not selectable to avoid accidental selections.

#### C. Visual Feedback - Selection Outline

**Function**: `createSelectionOutline(mesh: THREE.Mesh | THREE.Group)`

Creates a yellow wireframe outline around the selected object:

```typescript
function createSelectionOutline(mesh: THREE.Mesh | THREE.Group): THREE.Mesh | null {
  // Calculate bounding box
  const boundingBox = new THREE.Box3().setFromObject(mesh);
  const size = new THREE.Vector3();
  boundingBox.getSize(size);
  
  // Create slightly larger box for outline
  const outlineGeometry = new THREE.BoxGeometry(
    size.x * 1.1,
    size.y * 1.1,
    size.z * 1.1
  );
  
  // Create edge geometry for wireframe effect
  const edges = new THREE.EdgesGeometry(outlineGeometry);
  const outlineMaterial = new THREE.LineBasicMaterial({ 
    color: 0xffff00, // Yellow
    linewidth: 3,
    transparent: true,
    opacity: 0.8
  });
  
  const outline = new THREE.LineSegments(edges, outlineMaterial);
  outline.renderOrder = 1000; // Render on top
  
  return outline;
}
```

**Features**:
- Yellow color (#FFFF00) for high visibility
- 10% larger than the original object
- Wireframe/edge-based rendering
- High render order to appear on top
- Transparent to not obscure the object

#### D. Camera Repositioning

**Function**: `animateCameraToTarget(camera, controls, lookAtTarget, cameraTarget)`

Smoothly repositions the camera to center on the selected object while maintaining the current height:

```typescript
function animateCameraToTarget(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  lookAtTarget: THREE.Vector3,
  cameraTarget: THREE.Vector3
): void {
  const startPosition = camera.position.clone();
  const startTarget = controls.target.clone();
  const duration = 1000; // 1 second animation
  
  function animate() {
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-in-out function for smooth movement
    const easeProgress = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress;
    
    // Horizontal movement only (X and Z axes)
    camera.position.x = startPosition.x + (cameraTarget.x - startPosition.x) * easeProgress;
    camera.position.z = startPosition.z + (cameraTarget.z - startPosition.z) * easeProgress;
    
    // Update camera look-at target
    controls.target.lerp(lookAtTarget, easeProgress);
    controls.update();
  }
}
```

**Features**:
- **Horizontal-only movement**: Y-axis (height) remains constant
- **1-second smooth animation**: Uses ease-in-out easing
- **Centers on object**: Uses bounding box center as target
- **Non-blocking**: Animation runs independently

### 3. **User Interface Updates**

#### A. Selection Info Panel

A new info panel displays detailed information about the selected object:

**Location**: Bottom-left of the viewport  
**Style**: Yellow background with gold border for high visibility  
**Content**: Shows object type, ID, and relevant metadata

Example messages:
- `🎯 SELECTED: Vessel "MSC Mediterranean" | Type: Container Ship | ETA: 12/15/2025 3:00 PM`
- `🎯 SELECTED: Dock "Dock-A" | Location: North Port | Storage Areas: 3`
- `🎯 SELECTED: Storage Area "SA-001" | Type: Container | Capacity: 500 TEU`

#### B. Updated Controls Help

The info overlay now shows:
```
Use mouse to rotate - Scroll to zoom - Right-click to pan - Click to select
```

### 4. **State Management**

**New State Variables**:
- `selectedObjectRef`: Tracks currently selected object
- `outlineMeshRef`: Stores the outline mesh for cleanup
- `selectedInfo`: String state for displaying selection info

**Callbacks**:
- `onObjectSelected`: Optional callback to parent components
- Fires when an object is selected or deselected

---

## Usage Instructions

### For Users

1. **Navigate to 3D Visualization**: Go to `/port-3d-view` route
2. **Explore the Scene**: Use mouse to rotate, zoom, and pan
3. **Select a Facility**: Click on any dock, storage area, vessel, or resource
4. **Observe Results**:
   - Yellow outline appears around selected object
   - Camera smoothly centers on the object (horizontal movement)
   - Selection info panel shows detailed information
   - Console logs the selection

5. **Deselect**: Click on empty space to deselect

### For Developers

#### Listening to Selection Events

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

#### Adding New Selectable Types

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

---

## Testing Checklist

- [x] Click detection works on all supported entity types
- [x] Multiple entity types can be selected (docks, storage areas, vessels, resources)
- [x] Camera repositions horizontally to center selected facility
- [x] Camera maintains current height during repositioning
- [x] Visual feedback (yellow outline) appears on selection
- [x] Visual feedback is removed when deselecting
- [x] Selection info panel updates with correct information
- [x] Clicking empty space deselects current selection
- [x] Only one object can be selected at a time
- [x] Selection works with OrbitControls active
- [x] Memory cleanup on component unmount
- [x] No console errors during selection/deselection

---

## Performance Considerations

1. **Raycasting Efficiency**: Only performed on click events, not continuously
2. **Single Outline**: Previous outline is disposed before creating new one
3. **Animation**: Uses `requestAnimationFrame` for smooth 60fps animation
4. **Memory Management**: Outline geometry and materials properly disposed on cleanup
5. **Selective Detection**: Only facility types are selectable, reducing raycast checks

---

## Known Limitations

1. **Outline Shape**: Uses bounding box approximation, not exact object shape
2. **Linewidth**: May not be visible on all graphics cards (WebGL limitation)
3. **Overlapping Objects**: Selects the closest object based on raycast distance
4. **Camera Constraints**: Respects OrbitControls constraints (min/max distance)

---

## Future Enhancements

1. **Multi-selection**: Hold Ctrl/Cmd to select multiple objects
2. **Selection Highlight**: Use OutlinePass or bloom effect for better visuals
3. **Context Menu**: Right-click to show actions for selected object
4. **Keyboard Navigation**: Arrow keys to cycle through nearby objects
5. **Selection History**: Navigate back/forward through selections
6. **Focus Mode**: Isolate selected object by dimming others

---

## Related Documentation

- [3D Visualization Module](./3D_VISUALIZATION_MODULE.md)
- [3D Visualization Quick Start](./3D_VISUALIZATION_QUICK_START.md)
- [ObjectManager Implementation](../spa/src/modules/3d-visualization/components/ObjectManager.ts)
- [ThreeScene Component](../spa/src/modules/3d-visualization/components/ThreeScene.tsx)

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-12-15 | Development Team | Initial implementation of object picking |

---

## Conclusion

The object picking feature successfully implements all acceptance criteria:
- ✅ Detects mouse clicks on 3D objects using raycasting
- ✅ Supports multiple entity types (docks, storage areas, vessels, resources)
- ✅ Repositions camera horizontally to center selected facility
- ✅ Provides visual feedback with yellow outline
- ✅ Displays detailed selection information

The implementation is performant, memory-safe, and provides a smooth user experience for interacting with the 3D port environment.
