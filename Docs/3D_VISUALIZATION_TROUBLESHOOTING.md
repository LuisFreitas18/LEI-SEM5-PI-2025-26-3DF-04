# 🔧 3D Visualization - Troubleshooting Guide

## Problema: Não consigo ver nada em http://localhost:3000/port-3d-view

### ✅ Checklist de Verificação

#### 1. **Servidor está a correr?**
```bash
cd spa
npm run dev
```
Deve ver:
```
VITE v5.x.x  ready in XXX ms
➜  Local:   http://localhost:3000/
```

#### 2. **Está autenticado?**
- A rota `/port-3d-view` requer autenticação
- **PRIMEIRO**: Vá a `http://localhost:3000/` e faça login
- **DEPOIS**: Navegue para `http://localhost:3000/port-3d-view`

#### 3. **Verifique o Console do Browser**
Abra as Dev Tools (F12) e veja se há erros:
- Procure por mensagens com 🎨, 🌊, ✅
- Se vir erros de WebGL, o seu browser pode não suportar

#### 4. **Verifique a Rota**
- ✅ Correto: `http://localhost:3000/port-3d-view`
- ❌ Errado: `http://localhost:5173/port-3d-view`
- ❌ Errado: `http://localhost:3000/3d-view`

---

## 🔍 Diagnóstico Passo-a-Passo

### Passo 1: Verificar se a página carrega
Abra o console do browser (F12) e procure por estas mensagens:

```
🎨 Initializing Three.js scene...
✅ Renderer initialized
✅ OrbitControls initialized
🌊 Setting up port environment...
✅ Water added
✅ Ground added
✅ Port environment setup complete!
```

### Passo 2: Verificar erros comuns

#### ❌ ERRO: "Cannot find module 'three'"
**Solução**:
```bash
cd spa
npm install three @types/three
```

#### ❌ ERRO: "WebGL not supported"
**Solução**: 
- Use um browser moderno (Chrome, Firefox, Edge)
- Ative WebGL nas configurações do browser
- Atualize os drivers gráficos

#### ❌ ERRO: "Not authenticated"
**Solução**:
1. Vá para `http://localhost:3000/`
2. Faça login
3. Depois vá para `http://localhost:3000/port-3d-view`

#### ❌ ERRO: Tela preta
**Possíveis causas**:
1. Camera está mal posicionada
2. Objectos estão fora do campo de visão
3. Luzes não estão a funcionar

**Solução**: Verifique o console para logs de erro

---

## 🎯 Teste Rápido

### Teste 1: Página carrega?
1. Vá a `http://localhost:3000/`
2. Veja se aparece o Header e Footer
3. Faça login se necessário

### Teste 2: Menu de navegação existe?
- Procure por "🌊 3D View" no menu superior
- Se não aparecer, verifique se está autenticado com uma role válida

### Teste 3: Clique no menu
- Clique em "🌊 3D View"
- Deve navegar para `/port-3d-view`

### Teste 4: Canvas aparece?
- Deve ver um canvas 3D ocupando a maior parte da página
- Deve ter um fundo azul céu
- Deve ter overlays no topo esquerdo e direito

### Teste 5: Consegue interagir?
- **Rodar**: Click esquerdo + arrastar
- **Zoom**: Roda do rato
- **Pan**: Click direito + arrastar

---

## 🛠️ Soluções Rápidas

### Solução 1: Limpar cache e recarregar
```
CTRL + F5 (Windows/Linux)
CMD + SHIFT + R (Mac)
```

### Solução 2: Parar e reiniciar o servidor
```bash
# No terminal onde está a correr npm run dev:
CTRL + C  (para parar)
npm run dev  (para iniciar novamente)
```

### Solução 3: Reinstalar dependências
```bash
cd spa
rm -rf node_modules
npm install
npm run dev
```

### Solução 4: Verificar se o backend está a correr
Se usa autenticação Keycloak:
```bash
# Verifique se Keycloak está ativo em:
http://localhost:8080
```

---

## 📸 Como deve ser

### Quando funcionar, você verá:

1. **Header**: Com logo e menu de navegação
2. **Título**: "🌊 Port 3D Visualization"
3. **Canvas 3D**: Ocupando a maior parte da tela com:
   - Céu azul ao fundo
   - Água azul semi-transparente
   - Chão castanho
   - 3 docas cinzentas
   - 2 navios (azul e castanho)
   - 3 áreas de armazenamento
   - Grid de referência (opcional)

4. **Overlay superior esquerdo**: 
   ```
   🚢 Port Environment Loaded: 3 Docks, 2 Vessels, 3 Storage Areas
   Use mouse to rotate • Scroll to zoom • Right-click to pan
   ```

5. **Legenda superior direita**: Com cores dos elementos

6. **Footer**: Na parte inferior

---

## 🔴 Se AINDA não funcionar...

### Debug Avançado

1. **Abra o Inspector do React** (se tiver a extensão)
2. Procure pelo componente `PortVisualization3DPage`
3. Verifique se está a renderizar

### Verificar se o componente existe
```bash
# No terminal:
cd spa/src/pages
ls -la PortVisualization3DPage.tsx
```

### Verificar se a rota está registada
Abra: `spa/src/routing/AppRoutes.tsx`

Procure por:
```tsx
<Route 
  path="port-3d-view" 
  element={
    <RoleProtectedRoute requiredRoles={[...]}>
      <PortVisualization3DPage />
    </RoleProtectedRoute>
  } 
/>
```

### Criar uma versão simplificada para teste

Crie um ficheiro temporário: `spa/src/pages/Test3D.tsx`
```tsx
import * as THREE from 'three';

const Test3D = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer();

    renderer.setSize(window.innerWidth, window.innerHeight);
    ref.current.appendChild(renderer.domElement);

    const geometry = new THREE.BoxGeometry();
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    camera.position.z = 5;

    const animate = () => {
      requestAnimationFrame(animate);
      cube.rotation.x += 0.01;
      cube.rotation.y += 0.01;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      ref.current?.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} style={{ width: '100vw', height: '100vh' }} />;
};

export default Test3D;
```

Adicione uma rota temporária:
```tsx
<Route path="/test-3d" element={<Test3D />} />
```

Teste em: `http://localhost:3000/test-3d`

Se este funcionar, o problema está na implementação do PortEnvironment3D.
Se este NÃO funcionar, o problema é o Three.js ou WebGL.

---

## 📞 Informação Adicional Necessária

Se nada funcionar, precisamos de:

1. **Mensagem de erro exata** do console do browser
2. **Screenshot** da página
3. **Versão do browser** e sistema operativo
4. **Output do terminal** onde está `npm run dev`
5. **Resultado de**: 
   ```bash
   cd spa
   npm list three
   npm list react
   ```

---

## ✅ Checklist Final

Antes de desistir, confirme:

- [ ] Servidor a correr em http://localhost:3000
- [ ] Fez login no sistema
- [ ] Navegou para http://localhost:3000/port-3d-view (não 5173!)
- [ ] Console não mostra erros críticos
- [ ] Browser suporta WebGL (teste em chrome://gpu)
- [ ] Three.js está instalado (`npm list three`)
- [ ] Não há erros de compilação TypeScript

---

## 💡 Dica Extra: Teste WebGL

Vá a: https://get.webgl.org/

Se vir um cubo 3D a rodar = WebGL funciona
Se não vir = Problema com WebGL no seu sistema

---

*Este guia será atualizado conforme novos problemas forem identificados.*
