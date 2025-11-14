# 🎨 Modelos 3D - Port Management

## 📁 Estrutura

```
models/
├── ocean.glb              # 🌊 Modelo de oceano (exportado do Blender)
├── vessels/               # 🚢 Modelos de navios
│   ├── cargo-ship.glb
│   └── container-ship.glb
└── docks/                 # 🏗️ Modelos de docas e gruas
    ├── pier.glb
    └── crane.glb
```

---

## 🔄 Como Exportar do Blender

### **Passos para exportar `ocean.blend` como `ocean.glb`:**

1. **Abrir o Blender** com o ficheiro `ocean.blend`

2. **Selecionar o objeto** (oceano/água)
   - Clica no objeto na viewport
   - Ou seleciona na hierarquia (Outliner)

3. **Exportar como GLB:**
   ```
   File > Export > glTF 2.0 (.glb/.gltf)
   ```

4. **Configurações de Exportação:**
   - ✅ Format: **glTF Binary (.glb)** ← IMPORTANTE
   - ✅ Include: **Selected Objects** (ou **Visible Objects**)
   - ✅ Transform: **+Y Up** (conversão automática)
   - ✅ Geometry: **Apply Modifiers**
   - ✅ Materials: **Export**
   - ✅ Compression: **Enabled** (reduz tamanho)

5. **Guardar como:**
   ```
   C:\Users\zeraf\LEI-SEM5-PI-2025-26-3DF-04\spa\public\models\ocean.glb
   ```

6. **Confirmar:**
   - Verifica que o ficheiro `ocean.glb` foi criado
   - Tamanho típico: 100KB - 5MB

---

## 📦 Formatos Suportados

| Formato | Extensão | Uso | Recomendado |
|---------|----------|-----|-------------|
| **glTF Binary** | `.glb` | Single file (geometria + texturas) | ✅ SIM |
| **glTF JSON** | `.gltf` | Ficheiro JSON + bins separados | ❌ Não |
| **OBJ** | `.obj` | Geometria simples (sem animações) | ⚠️ Limitado |
| **FBX** | `.fbx` | Autodesk (complexo) | ❌ Não |
| **Blend** | `.blend` | Blender nativo | ❌ **NÃO suportado** |

**⚠️ IMPORTANTE:** Three.js **NÃO consegue** carregar ficheiros `.blend` diretamente!  
Tens sempre de exportar como `.glb` ou `.gltf`.

---

## 🎯 Otimização para Web

### **Reduzir Tamanho:**
1. **No Blender:**
   - Simplifica geometria (Modifier: Decimate)
   - Remove vértices desnecessários (Edit Mode > Mesh > Clean Up > Merge by Distance)
   - Usa texturas comprimidas (PNG → JPG ou WebP)

2. **Compressor online:**
   - [gltf.report](https://gltf.report/) - Upload e comprime
   - [glTF-Pipeline](https://github.com/CesiumGS/gltf-pipeline) - CLI tool

### **Tamanhos Recomendados:**
- ✅ Oceano: < 2MB
- ✅ Navio: < 1MB
- ✅ Doca/Grua: < 500KB

---

## 💻 Como Usar no Código

### **Carregar Ocean Model:**

```typescript
import { loadOceanModel } from '@/modules/3d-visualization/utils/ModelLoader';

// Em useEffect ou função async
const ocean = await loadOceanModel();
if (ocean) {
  scene.add(ocean);
  console.log('🌊 Ocean loaded!');
} else {
  console.log('⚠️ Using procedural water');
}
```

### **Carregar Qualquer Modelo:**

```typescript
import { modelLoader, MODELS } from '@/modules/3d-visualization/utils/ModelLoader';

const ship = await modelLoader.load('/models/vessels/cargo-ship.glb');
scene.add(ship);
```

### **Ajustar Posição/Escala:**

```typescript
const ocean = await loadOceanModel();
if (ocean) {
  ocean.position.set(0, 0, 0);
  ocean.scale.set(1, 1, 1);
  ocean.rotation.y = Math.PI / 2; // 90 graus
  scene.add(ocean);
}
```

---

## 🐛 Troubleshooting

### **Problema: "Model not found"**
**Solução:**
1. Verifica que o ficheiro está em `spa/public/models/ocean.glb`
2. Certifica-te que exportaste como `.glb` (não `.blend`)
3. Reinicia o servidor Vite (`npm run dev`)

### **Problema: "Model appears black/dark"**
**Solução:**
1. No Blender, adiciona materiais com cores
2. Exporta com materiais: `Materials > Export`
3. Ou adiciona luzes na cena Three.js

### **Problema: "Model is too big/small"**
**Solução:**
```typescript
ocean.scale.set(0.01, 0.01, 0.01); // Reduz 100x
// ou
ocean.scale.set(10, 10, 10); // Aumenta 10x
```

### **Problema: "Model is rotated wrong"**
**Solução:**
Na exportação do Blender:
- ✅ Transform: **+Y Up**
Ou no código:
```typescript
ocean.rotation.x = -Math.PI / 2; // Roda 90° em X
```

---

## 🎓 Recursos

### **Modelos 3D Gratuitos:**
- [Sketchfab](https://sketchfab.com/feed) - Milhares de modelos
- [Poly Haven](https://polyhaven.com/models) - CC0 (grátis)
- [TurboSquid Free](https://www.turbosquid.com/Search/3D-Models/free)
- [CGTrader Free](https://www.cgtrader.com/free-3d-models)

### **Tutoriais Blender → Three.js:**
- [Blender to Three.js Guide](https://threejs.org/docs/#manual/en/introduction/Loading-3D-models)
- [glTF Export Guide](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html)

---

**Criado:** 14 Nov 2025  
**Autor:** Grupo 3DF-04 - IARTI 2025/2026

**💡 DICA:** Exporta sempre como `.glb` para usar no Three.js!
