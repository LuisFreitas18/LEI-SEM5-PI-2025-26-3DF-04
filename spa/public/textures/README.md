# 🎨 Texturas para Modelação 3D - Port Management

## 📁 Estrutura de Pastas

```
textures/
├── water/          # Texturas de água (mar, oceano)
├── vessels/        # Texturas de navios (cascos, metal, pintura)
├── docks/          # Texturas de docas (betão, madeira, metal)
├── cranes/         # Texturas de gruas (metal industrial, cabos)
├── containers/     # Texturas de contentores (metal, enferrujado)
├── ground/         # Texturas de chão (asfalto, betão, terra)
└── sky/            # Texturas de céu (skybox, nuvens)
```

---

## 🖼️ Formatos Suportados

- **PNG** - Recomendado para transparência
- **JPG** - Recomendado para texturas grandes
- **WebP** - Melhor compressão
- **HDR/EXR** - Para iluminação avançada (skybox)

---

## 📋 Texturas Recomendadas por Categoria

### **1. Water (Água)** 🌊
Coloca aqui:
- `water-normal.jpg` - Normal map da água
- `water-diffuse.jpg` - Cor base da água
- `water-foam.png` - Espuma (com alpha)

**Fontes grátis:**
- [Poly Haven - Water](https://polyhaven.com/textures/water)
- [CC0 Textures - Water](https://cc0textures.com/list?q=water)

---

### **2. Vessels (Navios)** 🚢
Coloca aqui:
- `vessel-hull-metal.jpg` - Casco metálico
- `vessel-paint-white.jpg` - Pintura branca
- `vessel-paint-red.jpg` - Pintura vermelha
- `vessel-rust.jpg` - Ferrugem
- `vessel-deck.jpg` - Deck de madeira

**Fontes grátis:**
- [Poly Haven - Metal](https://polyhaven.com/textures/metal)
- [Texture Haven - Industrial](https://polyhaven.com/textures/industrial)

---

### **3. Docks (Docas)** 🏗️
Coloca aqui:
- `dock-concrete.jpg` - Betão
- `dock-wood.jpg` - Madeira envelhecida
- `dock-metal-panels.jpg` - Painéis metálicos

**Fontes grátis:**
- [Poly Haven - Concrete](https://polyhaven.com/textures/concrete)
- [CC0 Textures - Wood](https://cc0textures.com/list?q=wood)

---

### **4. Cranes (Gruas)** 🏗️
Coloca aqui:
- `crane-yellow-metal.jpg` - Metal amarelo industrial
- `crane-cables.jpg` - Cabos de aço
- `crane-rust.jpg` - Ferrugem industrial

---

### **5. Containers (Contentores)** 📦
Coloca aqui:
- `container-corrugated-metal.jpg` - Metal ondulado
- `container-blue.jpg` - Textura azul
- `container-red.jpg` - Textura vermelha
- `container-yellow.jpg` - Textura amarela
- `container-rust.jpg` - Ferrugem
- `container-logo.png` - Logos (com alpha)

**Fontes grátis:**
- [Poly Haven - Metal Corrugated](https://polyhaven.com/a/metal_corrugated)

---

### **6. Ground (Chão)** 🛣️
Coloca aqui:
- `ground-asphalt.jpg` - Asfalto
- `ground-concrete.jpg` - Betão
- `ground-gravel.jpg` - Gravilha
- `ground-dirt.jpg` - Terra

**Fontes grátis:**
- [Poly Haven - Ground](https://polyhaven.com/textures/ground)
- [CC0 Textures - Asphalt](https://cc0textures.com/list?q=asphalt)

---

### **7. Sky (Céu)** ☁️
Coloca aqui:
- `sky-day.hdr` - Céu diurno (HDRI)
- `sky-sunset.hdr` - Pôr do sol
- `sky-cloudy.jpg` - Céu nublado

**Fontes grátis:**
- [Poly Haven - HDRIs](https://polyhaven.com/hdris)
- [HDRI Haven](https://hdrihaven.com/)

---

## 📏 Tamanhos Recomendados

| Tipo | Resolução | Uso |
|------|-----------|-----|
| Texturas pequenas (logos) | 512x512 | Detalhes |
| Texturas médias | 1024x1024 | Objetos normais |
| Texturas grandes | 2048x2048 | Chão, água |
| Skybox/HDRI | 4096x2048 | Iluminação ambiente |

**⚠️ Importante:** Usa potências de 2 (512, 1024, 2048, 4096) para melhor performance.

---

## 🎨 PBR Textures (Physically Based Rendering)

Para texturas realistas, coloca conjuntos completos:

```
water/
  ├── water_diffuse.jpg      # Cor base
  ├── water_normal.jpg       # Normais (detalhes)
  ├── water_roughness.jpg    # Rugosidade
  ├── water_metallic.jpg     # Metálico
  └── water_ao.jpg           # Ambient Occlusion
```

---

## 🔗 Recursos Gratuitos

### **Sites Recomendados (CC0/Grátis):**
1. **Poly Haven** - https://polyhaven.com/textures
2. **CC0 Textures** - https://cc0textures.com/
3. **Texture Haven** - https://texturehaven.com/
4. **3D Textures** - https://3dtextures.me/
5. **Free PBR** - https://freepbr.com/

### **Como usar:**
1. Baixa a textura
2. Coloca na pasta correspondente
3. Usa no código: `/textures/water/water-diffuse.jpg`

---

## 💡 Dicas de Performance

✅ **Comprime as imagens** (usa TinyPNG ou similar)  
✅ **Usa WebP quando possível** (melhor compressão)  
✅ **Evita texturas gigantes** (máx 2048x2048 para web)  
✅ **Usa mipmaps** (Three.js faz automaticamente)  
✅ **Reutiliza texturas** (mesmo material = mesma textura)  

---

## 📝 Exemplo de Uso no Código

```typescript
import { TextureLoader } from 'three';

const textureLoader = new TextureLoader();

// Carregar textura
const waterTexture = textureLoader.load('/textures/water/water-diffuse.jpg');
const vesselTexture = textureLoader.load('/textures/vessels/vessel-hull-metal.jpg');

// Aplicar a material
const material = new MeshStandardMaterial({
  map: vesselTexture,
  roughness: 0.7,
  metalness: 0.8
});
```

---

**Criado:** 14 Nov 2025  
**Autor:** Grupo 3DF-04 - IARTI 2025/2026
