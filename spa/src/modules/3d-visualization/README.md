# 3D Visualization Module

> Interactive 3D visualization of the port environment using Three.js

## 🎯 Purpose

This module provides a comprehensive 3D visualization component for the Port Management System SPA. It allows users to interact with a visual representation of the port environment, including docks, vessels, storage areas, and other infrastructure.

## 📦 What's Included

### Components

- **`ThreeScene`**: Core Three.js rendering component with camera controls
- **`PortEnvironment3D`**: Port-specific 3D environment with docks, vessels, and storage areas

### Hooks

- **`useThreeScene`**: React hook for managing Three.js scene lifecycle

### Utilities

- **`sceneHelpers`**: Helper functions for creating 3D objects (water, ground, docks, vessels, storage areas)

### Types

- **Type definitions**: TypeScript interfaces for camera config, scene config, and port objects

## 🚀 Quick Start

### Import the Components

```tsx
import { PortEnvironment3D, ThreeScene } from '@/modules/3d-visualization';
```

### Basic Usage

```tsx
// Simple port environment visualization
<PortEnvironment3D showGrid={true} showAxes={false} />
```

### Custom Scene

```tsx
import ThreeScene from '@/modules/3d-visualization/components/ThreeScene';
import * as THREE from 'three';

const MyComponent = () => {
  const handleSceneSetup = (scene: THREE.Scene) => {
    // Add custom objects to the scene
    const geometry = new THREE.BoxGeometry(10, 10, 10);
    const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
  };

  return <ThreeScene onSceneReady={handleSceneSetup} />;
};
```

## 🎮 Controls

| Action | Input |
|--------|-------|
| Rotate | Left-click + drag |
| Zoom | Mouse wheel |
| Pan | Right-click + drag |

## 🏗️ Module Structure

```
3d-visualization/
├── components/
│   ├── ThreeScene.tsx          # Core renderer
│   ├── PortEnvironment3D.tsx   # Port visualization
│   └── index.ts                # Exports
├── hooks/
│   └── useThreeScene.ts        # Scene lifecycle hook
├── types/
│   └── index.ts                # Type definitions
├── utils/
│   └── sceneHelpers.ts         # 3D object creators
└── index.ts                    # Module entry
```

## 📚 API Reference

### PortEnvironment3D Props

```typescript
interface PortEnvironment3DProps {
  showGrid?: boolean;   // Show reference grid (default: true)
  showAxes?: boolean;   // Show XYZ axes (default: false)
  className?: string;   // Additional CSS classes
}
```

### ThreeScene Props

```typescript
interface ThreeSceneProps {
  children?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => void;
  onSceneReady?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer) => void;
  enableControls?: boolean;  // Enable orbit controls (default: true)
  backgroundColor?: number;  // Scene background color (default: 0x87ceeb)
  className?: string;
}
```

### Scene Helper Functions

```typescript
// Water plane
createWaterPlane(width: number, depth: number, level: number): THREE.Mesh

// Ground plane
createGroundPlane(width: number, depth: number): THREE.Mesh

// Dock structure
createDockStructure(x: number, z: number, width: number, depth: number, height: number): THREE.Group

// Vessel model
createVesselModel(length: number, width: number, height: number, color?: number): THREE.Group

// Storage area
createStorageArea(x: number, z: number, width: number, depth: number): THREE.Group

// Helpers
createGridHelper(size: number, divisions: number): THREE.GridHelper
createAxesHelper(size: number): THREE.AxesHelper
```

## 🔮 Future Enhancements

- [ ] Real-time data integration from backend API
- [ ] Interactive object selection and details panel
- [ ] Vessel movement animations
- [ ] Weather and environmental effects
- [ ] Custom camera presets
- [ ] Performance optimizations (LOD, instancing)
- [ ] VR/AR support

## 🐛 Known Issues

None at this time.

## 📖 Documentation

See [3D_VISUALIZATION_MODULE.md](../../../Docs/3D_VISUALIZATION_MODULE.md) for comprehensive documentation.

## 🤝 Contributing

When adding new 3D features:

1. Add utility functions to `utils/sceneHelpers.ts`
2. Update type definitions in `types/index.ts`
3. Create reusable components in `components/`
4. Document new features in the main documentation

## 📄 License

Part of the Port Management System project.
