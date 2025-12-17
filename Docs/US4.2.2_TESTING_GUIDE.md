# US 4.2.2 - Testing Guide

## Object Picking for Vessels and Major Operational Resources

This guide provides comprehensive testing procedures to verify that US 4.2.2 meets all acceptance criteria.

---

## Test Environment Setup

### Prerequisites
1. **Application Running**: SPA running on `http://localhost:5173`
2. **Backend API**: Port management API accessible
3. **Test Data**: Port environment loaded with vessels, cranes, docks, and storage areas
4. **Browser**: Modern browser with WebGL support (Chrome, Firefox, Edge)
5. **Console Access**: Browser developer console open for debugging

### Initial Setup
```bash
# From the spa directory
cd spa
npm install
npm run dev

# Navigate to 3D visualization
# Browser: http://localhost:5173/port-3d-view
```

---

## Acceptance Criteria Testing

### ✅ AC1: Object Picking Must Detect Mouse Interactions with 3D Models

#### Test Case 1.1: Click Detection on Vessel
**Objective**: Verify click events are detected on vessel 3D models

**Steps**:
1. Navigate to the 3D visualization page
2. Locate a vessel in the scene (brown-colored ship model)
3. Left-click directly on the vessel's 3D model
4. Observe the console output

**Expected Results**:
- ✅ Console logs: `🎯 Object selected: [vessel-id] (VESSEL) at position Vector3 {...}`
- ✅ No errors in console
- ✅ Click is registered immediately (< 50ms latency)

**Pass Criteria**: Console shows selection log with vessel ID and type

---

#### Test Case 1.2: Click Detection on Fixed Resource (Crane)
**Objective**: Verify click events are detected on crane 3D models

**Steps**:
1. Locate a crane or fixed resource in the scene
2. Left-click directly on the crane's 3D model
3. Observe the console output

**Expected Results**:
- ✅ Console logs: `🎯 Object selected: [resource-id] (FIXED_RESOURCE) at position Vector3 {...}`
- ✅ No errors in console

**Pass Criteria**: Console shows selection log with resource ID and type

---

#### Test Case 1.3: Click Detection on Dock
**Objective**: Verify click events are detected on dock 3D models

**Steps**:
1. Locate a dock area (gray platform)
2. Left-click on the dock's surface
3. Observe the console output

**Expected Results**:
- ✅ Console logs selection with dock ID
- ✅ Type is DOCK or GROUND

**Pass Criteria**: Console shows selection log with dock ID

---

#### Test Case 1.4: Click Detection on Storage Area
**Objective**: Verify click events are detected on storage area 3D models

**Steps**:
1. Locate a storage area (red container storage zone)
2. Left-click on the storage area
3. Observe the console output

**Expected Results**:
- ✅ Console logs selection with storage area ID
- ✅ Type is STORAGE_AREA

**Pass Criteria**: Console shows selection log with storage area ID

---

#### Test Case 1.5: Non-Selectable Objects
**Objective**: Verify that water, sky, and background are NOT selectable

**Steps**:
1. Click on the water surface
2. Click on the sky
3. Click on empty space

**Expected Results**:
- ✅ No selection occurs
- ✅ If an object was selected, it becomes deselected
- ✅ Console logs: `🔓 Object deselected` (if previously selected)

**Pass Criteria**: Background elements do not trigger selection

---

### ✅ AC2: Object Picking Must Support Multiple Entity Types

#### Test Case 2.1: Vessel Selection with Metadata
**Objective**: Verify vessel selection displays correct information

**Steps**:
1. Click on a vessel in the scene
2. Check the selection info panel (bottom-left, yellow background)
3. Verify displayed information

**Expected Results**:
- ✅ Panel shows: `🎯 SELECIONADO: Vessel "[name]" | Type: [type] | ETA: [date] | ETD: [date]`
- ✅ Metadata includes vessel name, type, ETA, ETD
- ✅ Information is accurate and matches backend data

**Pass Criteria**: All vessel metadata fields are displayed correctly

---

#### Test Case 2.2: Fixed Resource Selection with Metadata
**Objective**: Verify crane/resource selection displays correct information

**Steps**:
1. Click on a crane or fixed resource
2. Check the selection info panel
3. Verify displayed information

**Expected Results**:
- ✅ Panel shows: `🎯 SELECIONADO: Resource "[code]" | Type: [type] | Status: [status]`
- ✅ Metadata includes resource code, type, status
- ✅ Status shows ACTIVE, IDLE, or MAINTENANCE

**Pass Criteria**: All resource metadata fields are displayed correctly

---

#### Test Case 2.3: Dock Selection with Metadata
**Objective**: Verify dock selection displays correct information

**Steps**:
1. Click on a dock area
2. Check the selection info panel
3. Verify displayed information

**Expected Results**:
- ✅ Panel shows: `🎯 SELECIONADO: Dock "[name]" | Location: [location] | Storage Areas: [count]`
- ✅ Metadata includes dock name, location, storage area count

**Pass Criteria**: All dock metadata fields are displayed correctly

---

#### Test Case 2.4: Storage Area Selection with Metadata
**Objective**: Verify storage area selection displays correct information

**Steps**:
1. Click on a storage area
2. Check the selection info panel
3. Verify displayed information

**Expected Results**:
- ✅ Panel shows: `🎯 SELECIONADO: Storage Area "[id]" | Type: [type] | Capacity: [value] TEU`
- ✅ Metadata includes storage ID, type, capacity

**Pass Criteria**: All storage area metadata fields are displayed correctly

---

#### Test Case 2.5: Multiple Entity Type Switching
**Objective**: Verify switching between different entity types

**Steps**:
1. Click on a vessel → verify selection
2. Click on a crane → verify vessel deselects and crane selects
3. Click on a dock → verify crane deselects and dock selects
4. Click on a storage area → verify dock deselects and storage selects

**Expected Results**:
- ✅ Each click properly deselects the previous object
- ✅ New selection outline replaces the old one
- ✅ Selection info panel updates correctly for each type
- ✅ No outline overlap or residual outlines

**Pass Criteria**: Seamless switching between all entity types

---

### ✅ AC3: Camera Must Move Horizontally to Focus on Selected Element

#### Test Case 3.1: Camera Movement on Vessel Selection
**Objective**: Verify camera repositions to center vessel

**Steps**:
1. Position camera far from a vessel (rotate view away)
2. Click on the vessel
3. Observe camera movement

**Expected Results**:
- ✅ Camera smoothly moves to center the vessel in view
- ✅ Animation duration is approximately 1 second
- ✅ Movement is smooth with ease-in-out easing
- ✅ Camera maintains its current zoom level (distance)
- ✅ Vessel ends up centered in the viewport

**Pass Criteria**: Camera smoothly centers on vessel in ~1 second

---

#### Test Case 3.2: Camera Movement on Crane Selection
**Objective**: Verify camera repositions to center crane

**Steps**:
1. Position camera far from a crane
2. Click on the crane
3. Observe camera movement

**Expected Results**:
- ✅ Camera smoothly moves to center the crane
- ✅ Animation is smooth and non-jarring
- ✅ Current zoom level is maintained

**Pass Criteria**: Camera smoothly centers on crane

---

#### Test Case 3.3: Horizontal Movement (No Vertical Change)
**Objective**: Verify camera moves horizontally, not vertically

**Steps**:
1. Note the current camera height (Y position)
2. Click on an object at a different position
3. Observe camera movement
4. Check camera position in console (camera.position)

**Expected Results**:
- ✅ Camera moves in X and Z axes (horizontal plane)
- ✅ Camera Y position is maintained (no significant change)
- ✅ Movement is primarily horizontal

**Pass Criteria**: Camera height remains approximately constant

---

#### Test Case 3.4: Distance Preservation
**Objective**: Verify camera maintains viewing distance

**Steps**:
1. Zoom in close to an object
2. Click on a different object far away
3. Observe the final camera distance to the new object

**Expected Results**:
- ✅ Camera maintains the same distance from target
- ✅ No unexpected zoom in or zoom out
- ✅ Viewing angle is preserved

**Pass Criteria**: Camera distance remains consistent

---

#### Test Case 3.5: Animation Interruption
**Objective**: Verify behavior when clicking during camera animation

**Steps**:
1. Click on object A (starts camera animation)
2. Immediately click on object B (during animation)
3. Observe behavior

**Expected Results**:
- ✅ Previous animation is cancelled
- ✅ New animation to object B starts
- ✅ No jittering or erratic movement
- ✅ Smooth transition to new target

**Pass Criteria**: Camera smoothly transitions to new target

---

### ✅ AC4: Visual Feedback Must Confirm Element Selection

#### Test Case 4.1: Yellow Outline Appearance
**Objective**: Verify yellow outline appears on vessel selection

**Steps**:
1. Click on a vessel
2. Observe the visual feedback

**Expected Results**:
- ✅ Yellow wireframe outline appears around the vessel
- ✅ Outline is slightly larger than the vessel (10% bigger)
- ✅ Outline color is bright yellow (#FFFF00)
- ✅ Outline is semi-transparent (80% opacity)
- ✅ Outline appears immediately after click

**Pass Criteria**: Clear yellow outline visible around vessel

---

#### Test Case 4.2: Outline on Crane
**Objective**: Verify yellow outline appears on crane selection

**Steps**:
1. Click on a crane
2. Observe the visual feedback

**Expected Results**:
- ✅ Yellow wireframe outline appears around the crane
- ✅ Outline follows the crane's bounding box

**Pass Criteria**: Clear yellow outline visible around crane

---

#### Test Case 4.3: Selection Info Panel
**Objective**: Verify selection info panel updates correctly

**Steps**:
1. Click on a vessel
2. Locate the selection info panel (bottom-left)

**Expected Results**:
- ✅ Panel background changes from gray to yellow
- ✅ Panel shows `🎯 SELECIONADO:` prefix
- ✅ Panel displays entity-specific information
- ✅ Deselect button appears below the info text
- ✅ Panel has gold border (2px solid #ffd700)

**Pass Criteria**: Selection panel clearly indicates active selection

---

#### Test Case 4.4: Outline Removal on Deselection
**Objective**: Verify outline is removed when deselecting

**Steps**:
1. Select an object (outline appears)
2. Click on empty space
3. Observe the outline

**Expected Results**:
- ✅ Yellow outline disappears immediately
- ✅ No residual outline remains
- ✅ Selection panel returns to gray background
- ✅ Deselect button disappears

**Pass Criteria**: Outline is completely removed on deselection

---

#### Test Case 4.5: Outline Replacement
**Objective**: Verify outline is replaced when selecting new object

**Steps**:
1. Select object A (outline appears)
2. Select object B (different object)
3. Observe outline behavior

**Expected Results**:
- ✅ Outline on object A is removed
- ✅ New outline appears on object B
- ✅ No overlap of outlines
- ✅ Smooth transition between outlines

**Pass Criteria**: Only one outline visible at a time

---

## Integration Testing

### Test Case INT-1: Object Picking with Time Slider
**Objective**: Verify selection persists during time changes

**Steps**:
1. Select a vessel
2. Move the time slider to a different time
3. Observe selection state

**Expected Results**:
- ✅ Selection outline may disappear if vessel is no longer visible at that time
- ✅ Selection info panel updates appropriately
- ✅ No errors occur

**Pass Criteria**: Time changes handled gracefully

---

### Test Case INT-2: Object Picking with Data Refresh
**Objective**: Verify selection is cleared on data refresh

**Steps**:
1. Select a vessel or resource
2. Click the "🔄 Refresh Data" button
3. Observe selection state

**Expected Results**:
- ✅ Selection is cleared
- ✅ Outline is removed
- ✅ Selection panel returns to default state
- ✅ Scene reloads successfully

**Pass Criteria**: Selection cleared on refresh

---

### Test Case INT-3: Object Picking with Camera Controls
**Objective**: Verify selection works with OrbitControls

**Steps**:
1. Select an object
2. Rotate the view (left-drag)
3. Zoom in/out (scroll)
4. Pan the view (right-drag)
5. Observe selection state

**Expected Results**:
- ✅ Outline remains visible during camera movement
- ✅ Outline follows object position correctly
- ✅ Selection persists during all camera operations
- ✅ No visual glitches or flickering

**Pass Criteria**: Selection remains stable during camera manipulation

---

## Performance Testing

### Test Case PERF-1: Raycasting Performance
**Objective**: Measure raycasting performance on click

**Steps**:
1. Open browser performance profiler
2. Click on various objects (10-20 clicks)
3. Measure time from click to selection

**Expected Results**:
- ✅ Click-to-selection latency < 50ms
- ✅ No frame rate drops during raycasting
- ✅ Smooth 60fps animation

**Pass Criteria**: Raycasting completes in < 50ms

---

### Test Case PERF-2: Memory Management
**Objective**: Verify no memory leaks on repeated selections

**Steps**:
1. Open browser memory profiler
2. Select 20 different objects in sequence
3. Deselect each one
4. Check memory usage

**Expected Results**:
- ✅ Memory usage remains stable
- ✅ No significant memory increase
- ✅ Outline geometries and materials are properly disposed

**Pass Criteria**: No memory leaks detected

---

### Test Case PERF-3: Animation Frame Rate
**Objective**: Verify camera animation maintains 60fps

**Steps**:
1. Open browser performance monitor
2. Select objects that require camera movement
3. Monitor frame rate during animation

**Expected Results**:
- ✅ Animation runs at 60fps
- ✅ No jitter or stuttering
- ✅ Smooth motion throughout

**Pass Criteria**: Consistent 60fps during animation

---

## Edge Cases & Error Handling

### Test Case EDGE-1: Overlapping Objects
**Objective**: Test selection when objects overlap

**Steps**:
1. Find or create overlapping objects (e.g., crane near vessel)
2. Click on the overlapping area
3. Observe which object is selected

**Expected Results**:
- ✅ Closest object (by raycast distance) is selected
- ✅ No ambiguity in selection
- ✅ Consistent behavior

**Pass Criteria**: Closest object is consistently selected

---

### Test Case EDGE-2: Rapid Clicking
**Objective**: Test system with rapid successive clicks

**Steps**:
1. Rapidly click on different objects (5-10 clicks per second)
2. Observe system behavior

**Expected Results**:
- ✅ System handles rapid clicks gracefully
- ✅ No crashes or errors
- ✅ Last click determines final selection
- ✅ Proper cleanup of previous selections

**Pass Criteria**: System remains stable with rapid clicking

---

### Test Case EDGE-3: Object at Camera Boundaries
**Objective**: Test selection of objects at max camera distance

**Steps**:
1. Zoom out to maximum distance
2. Click on a small object (e.g., crane)
3. Observe selection behavior

**Expected Results**:
- ✅ Object can still be selected
- ✅ Raycasting works at max distance
- ✅ Outline is visible

**Pass Criteria**: Selection works at camera distance limits

---

### Test Case EDGE-4: Component Unmounting
**Objective**: Verify proper cleanup on component unmount

**Steps**:
1. Select an object
2. Navigate away from the 3D visualization page
3. Check browser console for errors
4. Return to 3D visualization

**Expected Results**:
- ✅ No errors on page navigation
- ✅ Event listeners are removed
- ✅ Outline mesh is disposed
- ✅ No memory leaks

**Pass Criteria**: Clean component unmount with no errors

---

## User Experience Testing

### Test Case UX-1: Selection Clarity
**Objective**: Evaluate clarity of selection feedback

**Steps**:
1. Select various objects
2. Ask test users to identify which object is selected

**Expected Results**:
- ✅ Users can easily identify selected object
- ✅ Yellow outline is clearly visible
- ✅ Selection panel information is readable

**Pass Criteria**: 100% user accuracy in identifying selection

---

### Test Case UX-2: Camera Movement Smoothness
**Objective**: Evaluate perceived smoothness of camera animation

**Steps**:
1. Select objects at various distances
2. Ask test users to rate smoothness (1-5 scale)

**Expected Results**:
- ✅ Average rating ≥ 4.0 out of 5
- ✅ No complaints of jittery movement
- ✅ Animation feels natural

**Pass Criteria**: Average smoothness rating ≥ 4.0

---

### Test Case UX-3: Information Usefulness
**Objective**: Evaluate usefulness of displayed information

**Steps**:
1. Select vessels and resources
2. Ask logistics operators if information is sufficient

**Expected Results**:
- ✅ Vessel info includes necessary scheduling data (ETA/ETD)
- ✅ Resource info includes operational status
- ✅ Information is actionable

**Pass Criteria**: Positive feedback from logistics operators

---

## Regression Testing

### Test Case REG-1: Previous US 4.2.1 Functionality
**Objective**: Verify US 4.2.1 functionality still works

**Steps**:
1. Test dock selection (original US 4.2.1)
2. Test storage area selection (original US 4.2.1)
3. Verify all original features

**Expected Results**:
- ✅ All US 4.2.1 features work as before
- ✅ No regressions introduced

**Pass Criteria**: US 4.2.1 functionality unchanged

---

## Browser Compatibility Testing

Test the following browsers:

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | Latest | ✅ Pass |
| Firefox | Latest | ✅ Pass |
| Edge | Latest | ✅ Pass |
| Safari | Latest | ⚠️ Limited (WebGL support) |

**Note**: Line thickness may vary on different graphics cards due to WebGL limitations.

---

## Test Data Requirements

### Minimum Test Data
- **Vessels**: At least 3 vessels with complete metadata
- **Fixed Resources**: At least 2 cranes/resources
- **Docks**: At least 2 docks
- **Storage Areas**: At least 3 storage areas

### Metadata Requirements
Each entity must have:
- Unique ID
- Type designation
- Relevant metadata fields populated

---

## Test Execution Checklist

- [ ] Environment setup complete
- [ ] Test data loaded
- [ ] All AC1 tests passed (mouse interactions)
- [ ] All AC2 tests passed (multiple entity types)
- [ ] All AC3 tests passed (camera focusing)
- [ ] All AC4 tests passed (visual feedback)
- [ ] Integration tests passed
- [ ] Performance tests passed
- [ ] Edge case tests passed
- [ ] User experience tests passed
- [ ] Regression tests passed
- [ ] Browser compatibility verified
- [ ] Documentation reviewed

---

## Test Summary Template

```
US 4.2.2 - Testing Report
Date: [DATE]
Tester: [NAME]
Environment: [BROWSER/VERSION]

Acceptance Criteria Results:
✅ AC1: Mouse Interaction Detection - PASSED
✅ AC2: Multiple Entity Types - PASSED
✅ AC3: Camera Horizontal Focusing - PASSED
✅ AC4: Visual Feedback - PASSED

Integration Tests: [X/Y PASSED]
Performance Tests: [X/Y PASSED]
Edge Cases: [X/Y PASSED]

Overall Result: ✅ PASSED / ❌ FAILED

Notes:
[Add any observations, issues, or recommendations]
```

---

## Defect Reporting

If you encounter issues, report them with:
1. **Test case ID**
2. **Steps to reproduce**
3. **Expected result**
4. **Actual result**
5. **Screenshots/console logs**
6. **Browser and version**

---

## Related Documentation

- [US 4.2.2 - Implementation Guide](./US4.2.2_OBJECT_PICKING_IMPLEMENTATION.md)
- [US 4.2.2 - Quick Reference](./US4.2.2_QUICK_REFERENCE.md)
- [US 4.2.1 - Testing Guide](./US4.2.1_TESTING_GUIDE.md)

---

**Last Updated**: December 17, 2025  
**Version**: 1.0  
**Test Coverage**: All Acceptance Criteria
