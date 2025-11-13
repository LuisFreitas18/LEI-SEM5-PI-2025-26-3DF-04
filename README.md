# Port Management System – LEI-SEM5-PI 2025/2026

> 🔄 **NEW**: Authentication migrated from Keycloak to **Auth0**!  
> 👥 **Team Setup**: See [TEAM_QUICK_START.md](./TEAM_QUICK_START.md) for quick onboarding

## Descrição Geral

O **Port Management System** é uma aplicação web desenvolvida no âmbito do **Projeto Integrador do 5.º semestre da Licenciatura em Engenharia Informática do ISEP (2025/2026)**.  
O objetivo do sistema é **gerir de forma inteligente e sustentável as operações de um porto**, simulando o funcionamento de uma **empresa portuária moderna** e integrando conceitos de logística, planeamento e tecnologia da informação.

A aplicação permite **planear, registar e monitorizar** as principais operações portuárias, nomeadamente:

- **Gestão de navios (Vessels)** e respetivas **visitas (Vessel Visits)**;
- **Registo e análise de carga (Cargo e Manifests)**;
- **Gestão de áreas de armazenamento (Storage Areas, Yards e Warehouses)**;
- **Coordenação de recursos físicos e humanos (Resources e Collaborators)**;
- **Gestão de agentes de navegação e representantes (Shipping Agents e Representatives)**;
- **Planeamento e alocação inteligente de recursos (Scheduling e Task Sequencing)**;
- **Visualização 3D** das operações do porto (docas, navios e contentores).

O sistema tem como meta demonstrar a integração entre diferentes áreas — **engenharia de software, sistemas de informação, inteligência artificial, gestão e interação gráfica** — resultando num **protótipo funcional e coerente com a realidade de um porto comercial moderno**.


## Arquitetura e Tecnologias

A aplicação é dividida em **dois grandes módulos principais**, que comunicam entre si através de **REST APIs**.

### Back-end

- **Linguagem:** C#  
- **Framework:** .NET 8 (Web API)  
- **Padrão:** Arquitetura em camadas com separação entre domínio, aplicação e infraestrutura.  
- **Funcionalidades principais:**
  - Exposição de endpoints REST para todas as operações de negócio;
  - Validação de dados (por exemplo, formato do *IMO Number* e do *Container ID*);
  - Gestão de entidades portuárias (navios, visitas, docas, recursos, colaboradores);
  - Implementação de regras de negócio e algoritmos de planeamento;
  - Persistência de dados (base de dados configurável em **SQL Server**);
  - Integração com provedores externos de autenticação (**IAM**, p.ex. Google/Microsoft).
  - Utilização de **Postman** para testes de sistema à API através de requests.

### Front-end

- **Linguagem:** JavaScript / TypeScript  
- **Framework:** Angular  
- **Bibliotecas:** Three.js (para visualização 3D)  
- **Funcionalidades principais:**
  - Interface web responsiva para os diferentes perfis de utilizador (Autoridade Portuária, Agente de Navegação, Operador Logístico e Administrador);
  - Comunicação com a API REST do back-end;
  - Visualização tridimensional do porto, das docas e dos navios em tempo real;
  - Representação de movimentação de carga, alocação de recursos e estado das operações;
  - Interatividade para consulta e edição de dados operacionais.

---

## Módulos Principais

| Módulo | Descrição |
|:-------|:-----------|
| **Vessels** | Gere a frota de navios registados, incluindo identificação (IMO), tipo, operador e capacidade. |
| **Vessel Visits** | Gere as visitas de navios ao porto: notificações, aprovações, atribuição de docas e planeamento de operações. |
| **Cargo & Manifests** | Trata da submissão e validação dos manifestos de carga (loading/unloading), incluindo posição dos contentores e tipos de mercadoria. |
| **Storage Management** | Gere as áreas de armazenamento (yards e warehouses), capacidade TEU e ocupação atual. |
| **Logistic Resources** | Administra os recursos físicos do porto (gruas, camiões, tratores), respetiva disponibilidade e capacidade. |
| **Human Resources** | Gere colaboradores e qualificações (operadores de grua, motoristas, técnicos especializados). |
| **Shipping Agents & Representatives** | Regista agentes de navegação e os seus representantes autorizados para submissão de visitas. |
| **Scheduling & Planning** | Módulo inteligente responsável por algoritmos de planeamento, alocação de recursos e sequenciamento de tarefas. |
| **3D Visualization** | Módulo de front-end que representa tridimensionalmente o porto, docas, navios e contentores usando Three.js. |

---

## Perfis de Utilizador

- **Port Authority Officer** – aprova visitas de navios, atribui docas e supervisiona operações.
- **Shipping Agent Representative** – submete notificações de visita e manifestos de carga.
- **Logistics Operator** – planeia e gere recursos físicos e humanos.
- **Administrator** – gere contas de utilizador, permissões e parâmetros do sistema.

---

## Objetivos do Projeto

1. **Integrar múltiplas áreas tecnológicas** (back-end, front-end, IA, interação gráfica, gestão);
2. **Simular o funcionamento real de um porto** e as suas dependências operacionais;
3. **Demonstrar boas práticas de engenharia de software** (DDD, REST, documentação, CI/CD);
4. **Aplicar algoritmos de planeamento e otimização** a um contexto realista;
5. **Promover a colaboração e integração entre equipas multidisciplinares.**

## Como Executar e Testar o Sistema

### - **Execução** -

#### Execução Rápida
```bash
run.bat
```
**Funcionalidades:**
- Fica listening em: `http://0.0.0.0:5000` e `https://0.0.0.0:5001` (0.0.0.0 significa que é possível usar o ip da máquina ou localhost se for na própria máquina)

### - **Build** -

#### Build Automatizado
```bash
build.bat
```
**Funcionalidades:**
- Clean da solução
- Restore de dependências NuGet
- Build em modo Release
- Verificação automática de erros

### - **Testes** -

#### Execução de Testes
```bash
test.bat
```
**Funcionalidades:**
- Executa todos os testes unitários
- Opção interativa para code coverage
- Geração de relatório HTML
- Abre relatório no browser

### - **Configuração** -

#### Toggle de Persistência
```bash
toggle-db-persistence.bat
```
**Opções:**
- **Development**: SQL Server (dados persistentes)
- **Testing**: In-Memory Database (dados temporários)

#### Toggle de Seeding
```bash
toggle-bootstrap.bat
```
**Opções:**
- **Enable**: Povoa BD com dados de exemplo
- **Disable**: BD vazia

#### Configuração SQL Server Remoto
```bash
setup-sqlserver-connection.bat
```
**Funcionalidades:**
- Input interativo para IP, database, credenciais
- Atualização automática do `appsettings.json`
- Teste de conexão
- Execução de migrações

### - **URLs Importantes** -
- **Backend API**: `http://localhost:5000`
- **Frontend SPA**: `http://localhost:3000`
- **Auth0 Dashboard**: `https://manage.auth0.com/` (Team Lead only)
- **Test Coverage Report**: `TestResults/html/index.html`

---

## 🔑 Authentication with Auth0

The system uses **Auth0** for OAuth 2.0 / OIDC authentication.

### 👥 Team Setup (Quick Start)

#### **For Team Lead** (One Time Setup)
1. Follow: [AUTH0_SETUP_GUIDE.md](./AUTH0_SETUP_GUIDE.md)
2. Create Auth0 tenant and configure APIs/Roles
3. Fill: [TEAM_CONFIGURATION_TEMPLATE.md](./TEAM_CONFIGURATION_TEMPLATE.md)
4. Share credentials with team

#### **For Team Members** (Each Developer)
1. Receive credentials from Team Lead
2. Follow: [TEAM_CONFIGURATION_TEMPLATE.md](./TEAM_CONFIGURATION_TEMPLATE.md)
3. Create `spa/.env` with Auth0 credentials
4. Run verification script: `.\check-team-setup.ps1`
5. Start coding!

### Quick Verification
```powershell
# Check your local setup
.\check-team-setup.ps1
```

**Roles Configured:**
- ✅ Administrator (full access)
- ✅ PortOperator (vessel management)
- ✅ LogisticsOperator (scheduling & storage)
- ✅ HRManager (staff & qualifications)

📚 **Full Documentation:**
- [TEAM_QUICK_START.md](./TEAM_QUICK_START.md) - Quick onboarding
- [AUTH0_SETUP_GUIDE.md](./AUTH0_SETUP_GUIDE.md) - Complete setup guide
- [MIGRATION_KEYCLOAK_TO_AUTH0.md](./MIGRATION_KEYCLOAK_TO_AUTH0.md) - What changed
- ✅ Users de teste pré-criados (admin, agent, logistics, portauthority)

**📖 Guia completo:** [KEYCLOAK_SETUP.md](./KEYCLOAK_SETUP.md)

**🔧 Documentação de autenticação:** [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md)

---