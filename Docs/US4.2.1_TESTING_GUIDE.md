# US 4.2.1 - Object Picking Quick Test Guide

## Quick Start Testing

### 1. Access 3D Visualization
```bash
cd spa
npm run dev
```
Navigate to: `http://localhost:5173/port-3d-view`

---

## Test Scenarios

### ✅ Test 1: Basic Object Selection

**Steps**:
1. Click on any dock (gray rectangular platform)
2. Observe:
   - Yellow outline appears around the dock
   - Camera smoothly moves to center the dock (horizontal movement only)
   - Selection info panel at bottom-left shows dock details
   - Console logs: `🎯 Object selected: [dock-id] (DOCK)`

**Expected Result**: ✅ Object is selected with visual feedback

---

### ✅ Test 2: Select Different Entity Types

**Steps**:
1. Click on a **vessel** (ship/boat model)
2. Click on a **storage area** (colored rectangular area)
3. Click on a **fixed resource** (crane or equipment)

**For each selection, verify**:
- Yellow outline appears
- Camera centers on the object
- Selection info shows correct entity type and metadata
- Previous selection is cleared (only one outline visible)

**Expected Result**: ✅ All entity types are selectable

---

### ✅ Test 3: Camera Horizontal Repositioning

**Steps**:
1. Position camera at high angle (bird's eye view)
2. Note the camera Y position (height)
3. Click on an object far from current view center
4. Observe camera movement

**Verify**:
- Camera moves horizontally (X and Z axes only)
- Camera height (Y position) remains constant
- Movement is smooth (1-second animation)
- Camera focuses on object center

**Expected Result**: ✅ Camera repositions horizontally only

---

### ✅ Test 4: Visual Feedback

**Steps**:
1. Select an object
2. Examine the outline

**Verify**:
- Outline is **yellow** (#FFFF00)
- Outline is slightly larger than the object (~10%)
- Outline is a wireframe/edge-based rendering
- Outline remains visible while rotating camera
- Only one outline visible at a time

**Expected Result**: ✅ Clear visual feedback on selection

---

### ✅ Test 5: Deselection

**Steps**:
1. Select any object
2. Click on **empty space** (water, sky, etc.)

**Verify**:
- Yellow outline disappears
- Selection info panel shows "No facility selected"
- Console logs deselection

**Expected Result**: ✅ Object is deselected

---

### ✅ Test 6: Selection Info Display

**Steps**:
1. Select a **vessel**
2. Check selection info panel (bottom-left, yellow background)

**Expected Info**:
```
🎯 SELECTED: Vessel "[Name]" | Type: [Type] | ETA: [Date] | ETD: [Date]
```

3. Select a **dock**

**Expected Info**:
```
🎯 SELECTED: Dock "[Name]" | Location: [Location] | Storage Areas: [Count]
```

4. Select a **storage area**

**Expected Info**:
```
🎯 SELECTED: Storage Area "[ID]" | Type: [Type] | Capacity: [Number] TEU
```

**Expected Result**: ✅ Correct information displayed for each type

---

### ✅ Test 7: Multiple Selections

**Steps**:
1. Select object A
2. Select object B (without deselecting A)

**Verify**:
- Outline moves from A to B
- Only one outline visible
- Selection info updates to B
- Previous outline is properly cleaned up (no memory leak)

**Expected Result**: ✅ New selection replaces old selection

---

### ✅ Test 8: Non-Selectable Objects

**Steps**:
1. Try clicking on:
   - **Water** (ocean/sea surface)
   - **Ground** (terrain if it's not a dock)
   - **Sky/Background**

**Verify**:
- No outline appears
- No selection info update
- Current selection (if any) is cleared
- No errors in console

**Expected Result**: ✅ Only facilities are selectable

---

### ✅ Test 9: Integration with Hover

**Steps**:
1. Hover over an object (without clicking)
2. Note the hover info at bottom
3. Click on the object

**Verify**:
- Hover info still works
- Selection is separate from hover
- Both hover and selection info are visible
- No conflicts between hover and click handlers

**Expected Result**: ✅ Hover and selection work together

---

### ✅ Test 10: Performance & Cleanup

**Steps**:
1. Select and deselect 10+ different objects
2. Monitor console for warnings/errors
3. Check browser memory usage (Dev Tools > Memory)

**Verify**:
- No memory leaks
- Smooth animations throughout
- No console errors
- Raycasting is performant (no lag on click)

**Expected Result**: ✅ No performance degradation

---

## Browser Compatibility Testing

Test in the following browsers:
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari (if available)

**Note**: Linewidth may appear differently on some graphics cards (WebGL limitation)

---

## Console Checks

### Expected Console Logs:

**On Selection**:
```
🎯 Object selected: vessel-001 (VESSEL) at position Vector3 {x: -100, y: 0, z: 50}
```

**On Deselection**:
```
(No specific log, but no errors)
```

### ⚠️ No Errors Should Appear:
- No raycasting errors
- No geometry disposal errors
- No undefined reference errors

---

## Automated Testing (Future)

### Unit Test Ideas:
```typescript
describe('Object Picking', () => {
  it('should detect click on 3D object', () => {});
  it('should create selection outline', () => {});
  it('should reposition camera horizontally', () => {});
  it('should dispose outline on deselection', () => {});
  it('should support multiple entity types', () => {});
});
```

### E2E Test Ideas (Cypress/Playwright):
```typescript
cy.visit('/port-3d-view');
cy.get('canvas').click(300, 200); // Click on canvas
cy.contains('SELECTED').should('be.visible');
```

---

## Troubleshooting

### Issue: Outline not visible
- **Check**: Graphics card support for linewidth
- **Solution**: Outline should still be created, may be thin

### Issue: Camera not moving
- **Check**: OrbitControls enabled
- **Check**: Console for errors
- **Solution**: Verify `enableControls` prop is true

### Issue: Cannot select object
- **Check**: Object type is in selectable list
- **Check**: Object is managed by ObjectManager
- **Solution**: Add type to selection condition

### Issue: Memory leak
- **Check**: Outline geometry/material disposal
- **Solution**: Verify cleanup in useEffect return

---

## Acceptance Criteria Verification

| Criteria | Test | Status |
|----------|------|--------|
| Object picking detects mouse interactions | Test 1, 2 | ✅ |
| Support multiple entity types | Test 2 | ✅ |
| Camera repositions horizontally | Test 3 | ✅ |
| Visual feedback confirms selection | Test 4 | ✅ |

---

## Additional Notes

- **Selection Animation**: 1 second duration with ease-in-out
- **Outline Color**: Yellow (#FFFF00) for high contrast
- **Supported Types**: DOCK, STORAGE_AREA, VESSEL, FIXED_RESOURCE
- **Camera Movement**: Horizontal only (preserves height)

---

## Quick Checklist

Before marking as complete:
- [ ] All test scenarios pass
- [ ] No console errors
- [ ] Visual feedback is clear
- [ ] Camera movement is smooth
- [ ] Multiple entity types work
- [ ] Selection info is accurate
- [ ] Deselection works
- [ ] No memory leaks
- [ ] Documentation is complete

---

**Testing Date**: ___________  
**Tester**: ___________  
**Result**: ✅ Pass / ❌ Fail  
**Notes**: ___________
