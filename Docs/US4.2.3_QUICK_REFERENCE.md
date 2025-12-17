# US 4.2.3 - Information Overlay Quick Reference

## 🎯 Quick Overview

**Feature**: Toggle information overlay with 'i' key to view detailed data about selected 3D elements.

**Access**: All system users (with role-based data restrictions)

**Key Binding**: Press **'i'** to toggle overlay on/off

---

## ⌨️ Keyboard Controls

| Key | Action |
|-----|--------|
| **i** | Toggle information overlay (show/hide) |
| **I** | Same as 'i' (case-insensitive) |

---

## 🚀 Quick Start

### Basic Usage

1. **Select an object** in the 3D scene (click on vessel, dock, etc.)
2. **Press 'i'** to open the information overlay
3. **Read the information** displayed in the center
4. **Press 'i' again** to close the overlay

### Tips

- 💡 Look for the pulsing blue hint: "Press 'i' to view detailed information"
- 🎥 You can still rotate, zoom, and pan the camera while the overlay is open
- 🔒 Some information is only visible to Port Authority Officers and Logistic Operators
- 🔄 Selecting a different object while the overlay is open will update it automatically

---

## 📊 Information Display

### General Information (All Users)

✅ **Always Visible**:
- Element name
- Element type
- Type-specific details (vessel type, storage capacity, etc.)

### Restricted Information (Authorized Users Only)

🔒 **Port Authority Officers & Logistic Operators**:
- **Vessels**: ETA, ETD, ongoing operations
- **Facilities**: Status, ongoing operations
- **Resources**: Operational status
- **Storage Areas**: Current occupancy

---

## 👥 User Roles

| Role | General Info | Restricted Info |
|------|-------------|----------------|
| **Regular User** | ✅ | ❌ |
| **Port Authority Officer** | ✅ | ✅ |
| **Logistic Operator** | ✅ | ✅ |
| **Administrator** | ✅ | ❌ |

*Note: Administrators need explicit Port Authority or Logistic Operator role for restricted data.*

---

## 🎨 Visual Guide

### Overlay Appearance

```
┌─────────────────────────────────────┐
│ 📋 Element Information              │
│                    Press 'i' to close│
├─────────────────────────────────────┤
│ GENERAL INFORMATION                 │
│   Name: MSC Mediterranean           │
│   Type: VESSEL                      │
│   Vessel Type: Container Ship       │
│                                     │
│ 🔒 RESTRICTED INFORMATION           │
│   ETA: 12/20/2025 3:00 PM          │
│   ETD: 12/22/2025 9:00 AM          │
│   Ongoing Operations: Loading       │
└─────────────────────────────────────┘
```

### Location
- **Center of screen** for maximum visibility
- **Semi-transparent dark background** for readability
- **Blue border** for visual clarity

---

## 🔧 Troubleshooting

### Overlay Doesn't Appear

✅ **Check**:
1. Is an object selected? (Yellow outline should be visible)
2. Are you pressing the correct key? (Try both 'i' and 'I')
3. Check browser console for error messages

### Missing Restricted Information

✅ **Check**:
1. Are you logged in as Port Authority Officer or Logistic Operator?
2. Does the selected element have restricted data?
3. Look for the message: "Additional operational details are available to Port Authority Officers and Logistic Operators"

### Camera Not Working

✅ **Check**:
- This shouldn't happen! The overlay has `pointerEvents: 'none'`
- Try pressing 'i' to close the overlay
- If issue persists, refresh the page

---

## 📝 Examples

### Example 1: Viewing Vessel Information

```
1. Click on a vessel in the 3D scene
2. Yellow outline appears around the vessel
3. Bottom-left panel shows: "🎯 SELECTED: Vessel 'MSC Mediterranean'"
4. Notice blue pulsing hint: "💡 Press 'i' to view detailed information"
5. Press 'i' key
6. Overlay appears showing:
   - General: Name, Type, Vessel Type
   - Restricted (if authorized): ETA, ETD, Ongoing Operations
```

### Example 2: Checking Storage Area Capacity

```
1. Click on a storage area
2. Press 'i' to open overlay
3. View general info: Storage Type, Max Capacity
4. If authorized, view: Current Occupancy
5. Example: "Current Occupancy: 347 / 500 TEU"
6. Press 'i' to close when done
```

### Example 3: Monitoring Dock Operations

```
1. Select a dock facility
2. Press 'i' for detailed view
3. General info: Dock name, location
4. Restricted info (if authorized):
   - Facility Status: "Operational"
   - Ongoing Operations: "Vessel MSC-001 Loading"
```

---

## 🎯 Use Cases

### For Port Authority Officers

**Monitoring Vessel Arrivals**:
1. Select incoming vessel
2. Press 'i' to check ETA
3. Review ongoing operations
4. Plan dock assignments

**Facility Status Checks**:
1. Select dock or storage area
2. Press 'i' for status
3. Check occupancy levels
4. Monitor operations

### For Logistic Operators

**Planning Operations**:
1. Check vessel ETD times
2. Monitor resource status
3. Verify storage capacity
4. Coordinate operations

**Capacity Management**:
1. View storage area occupancy
2. Plan cargo placement
3. Optimize space usage

### For Regular Users

**Basic Information**:
1. Identify elements
2. View element types
3. Understand port layout
4. Learn about facilities

---

## 💡 Pro Tips

1. **Quick Toggle**: Press 'i' repeatedly to quickly show/hide info
2. **Multi-Object Comparison**: Open overlay, click different objects to compare
3. **Camera Work**: Rotate view while overlay is open to inspect from all angles
4. **Hint Awareness**: The pulsing hint only appears when an object is selected
5. **Keyboard Focus**: Make sure browser window has focus (click on 3D view first)

---

## 📚 Related Features

- **US 4.2.1**: Object selection (click to select)
- **US 4.2.2**: Vessel and resource picking
- **Time Slider**: View historical states
- **Camera Controls**: Rotate, zoom, pan

---

## 🔗 Related Commands

### Browser Commands
```bash
# Navigate to 3D visualization
http://localhost:5173/port-3d-view

# Open browser console (for debugging)
F12 or Ctrl+Shift+I
```

### Development Commands
```bash
# Run frontend
cd spa
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

---

## ⚡ Quick Reference Card

```
╔════════════════════════════════════╗
║  US 4.2.3 - Info Overlay Cheat Sheet ║
╠════════════════════════════════════╣
║ Toggle Overlay:            Press 'i' ║
║ Close Overlay:             Press 'i' ║
║ Select Object:          Left-click  ║
║ Deselect:      Click empty space    ║
╠════════════════════════════════════╣
║ 📋 General Info:        All users   ║
║ 🔒 Restricted:    Port Auth/Logist  ║
║ 🎥 Camera:         Always works     ║
╚════════════════════════════════════╝
```

---

## 🆘 Support

**Issue**: Overlay not showing?  
**Solution**: Ensure an object is selected first (yellow outline)

**Issue**: Can't see restricted data?  
**Solution**: Check your user role (must be Port Authority or Logistic Operator)

**Issue**: Camera stuck?  
**Solution**: Should never happen! Overlay doesn't block camera. Try refreshing page.

**Issue**: Wrong data showing?  
**Solution**: Overlay reflects backend data. Check if data was refreshed recently.

---

## 📄 Documentation Links

- [Full Implementation Guide](./US4.2.3_INFORMATION_OVERLAY_IMPLEMENTATION.md)
- [Object Picking Guide](./US4.2.1_OBJECT_PICKING_IMPLEMENTATION.md)
- [3D Visualization Module](./3D_VISUALIZATION_MODULE.md)
- [Authentication Setup](../AUTHENTICATION_SETUP.md)

---

**Version**: 1.0  
**Last Updated**: December 17, 2025  
**Status**: ✅ Ready to Use
