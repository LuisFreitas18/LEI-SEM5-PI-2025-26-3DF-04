# 🚀 3D Visualization Module - Quick Start Guide

## Getting Started in 5 Minutes

### Step 1: Verify Installation
```bash
cd spa
npm install  # Ensure three.js is installed
```

### Step 2: Start the Application
```bash
npm run dev
```

### Step 3: Access the 3D View
1. Open browser to `http://localhost:3000`
2. Login with any valid credentials
3. Click **"🌊 3D View"** in the navigation menu

### Step 4: Interact with the Scene
- **Rotate**: Left-click + drag
- **Zoom**: Mouse wheel
- **Pan**: Right-click + drag

---

## 🎯 What You'll See

### Default Scene Elements
- 🌊 **Water plane** (blue, semi-transparent)
- 🟫 **Ground** (brown)
- 🏗️ **3 Docks** (gray platforms)
- 🚢 **2 Vessels** (blue and brown ships)
- 📦 **3 Storage Areas** (with red boundaries)
- 📏 **Grid** (toggleable reference grid)

### Interactive Controls (Top Header)
- ☑️ **Show Grid**: Toggle reference grid
- ☑️ **Show Axes**: Toggle XYZ axes

---

## 📁 Key Files

```
spa/src/
├── modules/3d-visualization/
│   ├── components/
│   │   ├── ThreeScene.tsx          # Core renderer
│   │   └── PortEnvironment3D.tsx   # Port scene
│   └── utils/
│       └── sceneHelpers.ts         # 3D object creators
├── pages/
│   └── PortVisualization3DPage.tsx # Main page
└── routing/
    └── AppRoutes.tsx               # Route config
```

---

## 🎨 Customization Examples

### Change Background Color
```tsx
<ThreeScene backgroundColor={0x000033} />  // Dark blue
```

### Hide Grid
```tsx
<PortEnvironment3D showGrid={false} />
```

### Add Custom Object
```tsx
import { createVesselModel } from '@/modules/3d-visualization';

const handleSceneSetup = (scene: THREE.Scene) => {
  const vessel = createVesselModel(30, 12, 7, 0xff0000); // Red vessel
  vessel.position.set(0, 0, 0);
  scene.add(vessel);
};

<ThreeScene onSceneReady={handleSceneSetup} />
```

---

## 🐛 Troubleshooting

### Scene Not Rendering
- ✅ Check browser supports WebGL 2.0
- ✅ Check console for errors
- ✅ Try refreshing the page

### Poor Performance
- ✅ Disable shadows in ThreeScene component
- ✅ Reduce scene complexity
- ✅ Update graphics drivers

### Controls Not Working
- ✅ Ensure `enableControls={true}` (default)
- ✅ Check for JavaScript errors
- ✅ Try different mouse/trackpad

---

## 📚 Learn More

- **Full Documentation**: `/Docs/3D_VISUALIZATION_MODULE.md`
- **Implementation Summary**: `/Docs/3D_VISUALIZATION_IMPLEMENTATION_SUMMARY.md`
- **Module README**: `/spa/src/modules/3d-visualization/README.md`
- **Three.js Docs**: https://threejs.org/docs/

---

## ✅ Acceptance Criteria Status

| Criteria | Status |
|----------|--------|
| 3D engine embedded as component | ✅ |
| Loads with SPA routing | ✅ |
| No UI/auth breaking | ✅ |
| Code in repository | ✅ |

**ALL CRITERIA MET** ✅

---

*Happy 3D Visualizing! 🌊*
