# Relatório Técnico: Módulo de Visualização 3D
**Projeto:** Sistema de Gestão Portuária | **Data:** Janeiro 2026

## 1. Descrição do Trabalho

Desenvolvimento e integração de um módulo de visualização 3D no sistema de gestão portuária (SPA), permitindo visualizar e interagir com uma representação tridimensional do ambiente portuário (docas, navios, áreas de armazenamento e recursos operacionais), consumindo dados reais através de APIs REST. Implementação em duas fases: Sprint 3.3 (US 3.3.1-3.3.6) - estrutura base, renderização, iluminação e controlos de câmara; Sprint 4.2 (US 4.2.1-4.2.7) - interação avançada, object picking, visualização de estados operacionais e sistema de informação contextual.

## 2. Tecnologias Utilizadas

**Three.js (r150+)** - Motor de renderização 3D WebGL | **React 18.2+** - Framework UI | **TypeScript 5.2+** - Tipagem estática | **React Router 6.20+** - Roteamento (`/port-3d-view`) | **OrbitControls** - Controlo de câmara | **Auth0** - Autenticação por roles.

**Arquitetura:** Módulo em `spa/src/modules/3d-visualization/` com componentes (ThreeScene, PortEnvironment3D, ObjectManager, SceneObjectFactory), serviços API, helpers (água, texturas) e gestão de estado.

**Funcionalidades:** Renderização de instalações/navios/recursos, iluminação multinível (ambiente + direcional + spotlight), texturas distintas por categoria, object picking com outline amarelo, overlay de informação adaptado ao role, visualização de estados operacionais por cores, plano de água e reset de câmara.

## 3. Interações do Utilizador

**Ações do Rato:**

| Ação | Função | US |
|------|--------|-----|
| **Botão direito + arrastar** | Orbitar câmara em torno do alvo | 3.3.6 |
| **Roda do rato** | Zoom in/out dentro de limites | 3.3.6 |
| **Clique esquerdo** | Selecionar instalação/navio/recurso | 4.2.1, 4.2.2 |

**Atalhos de Teclado:** **I** - Toggle overlay de informação (US 4.2.3) | **R** - Reset câmara para visão geral (US 4.2.7)

**Feedback Visual:** Seleção via outline amarelo 110%; Estados dos navios por cor (Verde-operacional, Amarelo-espera, Vermelho-manutenção); Hover com tooltip; Spotlight dinâmico (US 4.2.5). Câmara com rotação suave, reposicionamento horizontal automático e animação 1s ease-in-out.

## 4. Peculiaridades Técnicas

### 4.1 Sistema de Object Picking

Implementado usando **Raycasting** do Three.js: converte coordenadas 2D do rato para coordenadas normalizadas do dispositivo (NDC), lança raio desde a câmara através do ponto clicado, deteta interseções com objetos marcados como `pickable` e seleciona o mais próximo da câmara.

### 4.2 Gestão de Dados

O módulo consome dados do backend através da API REST `/api/DockPortView` com sistema de cache otimizado para reduzir chamadas HTTP. Dados em formato JSON estruturado com coordenadas 3D, dimensões e metadados.

### 4.3 Controlo de Acesso

Rota `/port-3d-view` protegida por autenticação Auth0, acessível a roles: Administrator, PortAuthorityOfficer, LogisticsOperator, ShippingAgentRepresentative. O overlay de informação (tecla "i") apresenta diferentes níveis de detalhe consoante o role: todos os utilizadores veem nome e descrição básica; Port Authority Officer e Logistics Operator veem dados operacionais detalhados (status, ETA, ETD, operações em curso).

### 4.4 Performance

**Object Picking:** Implementado via Raycasting do Three.js - converte coordenadas 2D do rato para NDC, lança raio desde a câmara e deteta interseções com objetos `pickable`, selecionando o mais próximo.

**Gestão de Dados:** Consome API REST `/api/DockPortView` com cache otimizado. Formato JSON com coordenadas 3D, dimensões e metadados.

**Controlo de Acesso:** Rota protegida por Auth0 (roles: Administrator, PortAuthorityOfficer, LogisticsOperator, ShippingAgentRepresentative). Overlay (tecla "i") adaptado ao role: todos veem nome/descrição; Port Authority/Logistics veem dados operacionais (status, ETA, ETD).

**Performance:** WebGLRenderer com antialiasing, shadows PCFSoftShadowMap, 60 FPS, canvas responsive, reutilização geometry/materials, frustum culling automático.

**Objetos Relacionados:** Elementos com múltiplas representações 3D (doca = rampa + chão) são identificados e selecionados automaticamente como grupo.

## 5. Conclusão

O módulo foi desenvolvido com sucesso, cumprindo todos os critérios das US 3.3.1-3.3.6 e 4.2.1-4.2.7. A solução é escalável, performante e totalmente integrada na SPA