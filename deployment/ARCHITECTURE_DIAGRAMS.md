# 📐 Diagramas de Arquitetura - Port Management System

## 🏗️ Arquitetura de Deployment

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENTE (Browser)                              │
│                        http://10.9.51.206:3000                             │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ HTTP Requests
                                 │
┌────────────────────────────────▼────────────────────────────────────────────┐
│                     VM 10.9.51.206 (Principal)                             │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                    Frontend React SPA (Porta 3000)                   │  │
│  │  - Vite Dev Server                                                   │  │
│  │  - Three.js (Visualização 3D)                                        │  │
│  │  - Auth0 Integration                                                 │  │
│  └────────────────────────────┬─────────────────────────────────────────┘  │
│                                │                                            │
│                                │ REST API Calls                             │
│                                │                                            │
│  ┌────────────────────────────▼─────────────────────────────────────────┐  │
│  │              Backend .NET Core 8 (Porta 5000)                        │  │
│  │  - Domain-Driven Design Architecture                                 │  │
│  │  - Entity Framework Core                                             │  │
│  │  - JWT Authentication                                                │  │
│  │  - Swagger/OpenAPI                                                   │  │
│  └────────────────┬────────────────────────┬──────────────────────────┬─┘  │
│                   │                        │                          │    │
│                   │                        │                          │    │
│         ┌─────────▼──────────┐   ┌────────▼────────┐      ┌─────────▼────┐│
│         │   PostgreSQL DB    │   │  External APIs  │      │  Prolog API  ││
│         │   (User Data,      │   │  (if any)       │      │  (Scheduling)││
│         │    Port Data)      │   └─────────────────┘      └──────┬───────┘│
│         └────────────────────┘                                   │        │
└──────────────────────────────────────────────────────────────────┼────────┘
                                                                    │
                                                                    │ HTTP
                                                                    │
┌───────────────────────────────────────────────────────────────────▼────────┐
│                  VM vs922.dei.isep.ipp.pt (Secundária)                     │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │              Prolog Server (SWI-Prolog) - Porta 8080                │  │
│  │  - HTTP Server Nativo (http_server.pl)                              │  │
│  │  - Algoritmos de Scheduling:                                        │  │
│  │    • Optimal (Branch & Bound)                                       │  │
│  │    • Heuristics (EAT, EDT, SPT, MST, Custom)                       │  │
│  │    • Genetic Algorithm (US 4.3.1)                                  │  │
│  │    • Multi-Crane Scheduling                                        │  │
│  │    • Auto-Select Algorithm (US 4.3.2)                              │  │
│  │    • Dock Rebalancing (US 4.3.3)                                   │  │
│  └────────────────────────────┬─────────────────────────────────────────┘  │
│                                │                                            │
│                                │ (Shared VM)                                │
│                                │                                            │
│  ┌────────────────────────────▼─────────────────────────────────────────┐  │
│  │         OEM Backend (Node.js + Fastify) - Porta 5100                │  │
│  │  - TypeScript                                                        │  │
│  │  - Operation Plans Management (US 4.1.5)                            │  │
│  │  - Vessel Visit Execution (US 4.1.10)                               │  │
│  │  - Complementary Tasks Management (US 4.1.15)                       │  │
│  │  - Swagger Documentation                                            │  │
│  └────────────────────────────┬─────────────────────────────────────────┘  │
│                                │                                            │
│                                │                                            │
│                      ┌─────────▼──────────┐                                │
│                      │     MongoDB        │                                │
│                      │  (Operation Plans, │                                │
│                      │   Execution Data)  │                                │
│                      └────────────────────┘                                │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 🔄 Fluxo de Comunicação

```
┌──────────┐
│ Browser  │
│ Cliente  │
└─────┬────┘
      │
      │ 1. Acede a http://10.9.51.206:3000
      │
      ▼
┌─────────────────┐
│  React SPA      │──────┐
│  (VM 10.9.51)   │      │
└─────┬───────────┘      │
      │                  │
      │ 2. Login         │ 3. API Calls
      │ (Auth0)          │    (REST)
      │                  │
      ▼                  ▼
┌────────────┐     ┌─────────────────┐
│   Auth0    │     │  Backend .NET   │
│  (Cloud)   │     │  (VM 10.9.51)   │
└────────────┘     └─────┬───────────┘
                         │
                         │ 4. Scheduling
                         │    Request
                         │
                         ▼
                   ┌─────────────────┐
                   │ Prolog Server   │
                   │   (VM vs922)    │
                   └─────────────────┘

┌──────────────┐
│  React SPA   │
│ (VM 10.9.51) │
└──────┬───────┘
       │
       │ 5. Operation Plans
       │    Request
       │
       ▼
┌──────────────────┐
│  OEM Backend     │
│  (VM vs922)      │
└──────┬───────────┘
       │
       │ 6. Data
       │
       ▼
┌──────────────────┐
│    MongoDB       │
│   (VM vs922)     │
└──────────────────┘
```

## 🔐 Arquitetura de Segurança

```
┌─────────────────────────────────────────────────────────────┐
│                       Utilizador                            │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ 1. Login
                          ▼
                    ┌──────────┐
                    │  Auth0   │
                    │ (OAuth2) │
                    └────┬─────┘
                         │
                         │ 2. JWT Token
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Frontend React                           │
│              (Guarda token no localStorage)                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ 3. Request + Token
                       │    (Authorization: Bearer <token>)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend .NET                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 1. Valida assinatura do token (chave pública Auth0) │   │
│  │ 2. Extrai roles do token                            │   │
│  │ 3. Verifica autorização ([Authorize] attributes)    │   │
│  │ 4. Processa request se autorizado                   │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              Comunicação Backend → OEM Backend              │
│                                                             │
│  Backend .NET ─────────► OEM Backend                        │
│                          (Header: X-Internal-API-Key)       │
│                                                             │
│  Validação:                                                 │
│  - Verifica se X-Internal-API-Key == INTERNAL_API_KEY       │
│  - Se válido, processa request                              │
│  - Se inválido, retorna 401 Unauthorized                    │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Portas e Serviços

```
VM 10.9.51.206:
├── 5000  → Backend .NET (HTTP)
├── 5001  → Backend .NET (HTTPS)
├── 3000  → Frontend React (HTTP)
└── 5432  → PostgreSQL

VM vs922.dei.isep.ipp.pt:
├── 8080  → Prolog Server (HTTP)
├── 5100  → OEM Backend (HTTP)
├── 27017 → MongoDB
└── 80/443 → Nginx (se configurado)
```

## 🌐 Fluxo de Deployment

```
┌──────────────────┐
│ Máquina Local    │
│ (Windows)        │
└────────┬─────────┘
         │
         │ 1. .\deploy-to-vs922.ps1
         │
         ▼
┌──────────────────────────────────────────┐
│ Script PowerShell                        │
│ - Cria chave SSH (se não existir)       │
│ - Transfere scripts para VM              │
└────────┬─────────────────────────────────┘
         │
         │ 2. SCP (Secure Copy)
         │
         ▼
┌──────────────────────────────────────────┐
│ VM vs922                                 │
│ /tmp/setup-vm-vs922.sh                  │
│ /tmp/setup-prolog-service.sh            │
│ /tmp/setup-oem-service.sh               │
│ /tmp/setup-nginx-proxies.sh             │
└────────┬─────────────────────────────────┘
         │
         │ 3. SSH Execute
         │
         ▼
┌──────────────────────────────────────────┐
│ Instalação                               │
│ - apt-get update                         │
│ - Instala SWI-Prolog                     │
│ - Instala Node.js 20.x                   │
│ - Instala MongoDB                        │
└────────┬─────────────────────────────────┘
         │
         │ 4. Transfer files
         │
         ▼
┌──────────────────────────────────────────┐
│ Aplicações                               │
│ /opt/prolog-server/                      │
│ /opt/oem-backend/                        │
└────────┬─────────────────────────────────┘
         │
         │ 5. Configure services
         │
         ▼
┌──────────────────────────────────────────┐
│ Systemd Services                         │
│ /etc/systemd/system/prolog-server.service│
│ /etc/systemd/system/oem-backend.service  │
└────────┬─────────────────────────────────┘
         │
         │ 6. Start services
         │
         ▼
┌──────────────────────────────────────────┐
│ ✅ Serviços em Execução                  │
│ systemctl status prolog-server           │
│ systemctl status oem-backend             │
└──────────────────────────────────────────┘
```

## 🔧 Tecnologias por Camada

```
┌─────────────────────────────────────────────────────────────┐
│                      APRESENTAÇÃO                           │
│  React 18 • TypeScript • Three.js • Vite • Auth0 SDK       │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST
┌────────────────────────▼────────────────────────────────────┐
│                       APLICAÇÃO                             │
│  .NET 8 • C# • Entity Framework Core • AutoMapper          │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
┌────────▼────────┐ ┌───▼────────┐ ┌────▼────────┐
│     DOMÍNIO     │ │  SCHEDULE  │ │     OEM     │
│  DDD • Entities │ │  Prolog    │ │  Node.js    │
│  Value Objects  │ │  SWI-Prolog│ │  Fastify    │
│  Aggregates     │ │  Algorithms│ │  TypeScript │
└────────┬────────┘ └───┬────────┘ └────┬────────┘
         │              │               │
┌────────▼──────────────▼───────────────▼─────────┐
│              INFRAESTRUTURA                      │
│  PostgreSQL • MongoDB • Nginx • Systemd          │
└──────────────────────────────────────────────────┘
```

## 📈 Escalabilidade

```
Atual (2 VMs):
┌────────┐     ┌────────┐
│  VM1   │     │  VM2   │
│ .NET   │────►│Prolog  │
│ React  │     │  OEM   │
└────────┘     └────────┘

Futuro (Load Balancing):
                  ┌─────────────┐
                  │ Load Balancer│
                  └──────┬───────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼────┐      ┌────▼────┐     ┌────▼────┐
   │  VM1    │      │  VM2    │     │  VM3    │
   │ .NET    │      │ .NET    │     │ .NET    │
   └─────────┘      └─────────┘     └─────────┘
        │                │                │
        └────────────────┼────────────────┘
                         │
                    ┌────▼────┐
                    │Database │
                    │Cluster  │
                    └─────────┘
```

---

**Nota:** Estes diagramas podem ser exportados para ferramentas como:
- Draw.io
- Lucidchart
- PlantUML
- Mermaid (suportado nativamente no GitHub)

Para relatórios académicos, recomenda-se criar versões mais detalhadas usando ferramentas específicas de diagramação.
