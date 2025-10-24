# US 2.2.12 - Resource Management Documentation

## 📋 User Story
**As a Logistics Operator, I want to register and manage physical resources (create, update, deactivate), so that they can be accurately considered during planning and scheduling operations.**

## 🎯 Overview
This documentation follows the **C4 Model** combined with the **4+1 Architectural View Model** according to the structure defined in the Excel guidelines.

---

## 📁 Documentation Structure (Excel-Based)

### Level 1 - Contexto (System Context)

#### 🧩 Vista Lógica: Componentes
- **`Level1/LogicalView/US2212-Components.puml`**
  - High-level system components
  - Logistics Operator interaction with Resource Management
  - Database connection

#### 🔄 Vista Processos: SSD (System Sequence Diagram)
- **`Level1/ProcessView/US2212.puml`**
  - Create Resource
  - Update Resource
  - Deactivate/Reactivate Resource
  - Search Resources

#### 📝 Casos de Uso (Use Cases)
- **`Level1/UseCases/US2212-UseCases.puml`**
  - UC1: Create Resource
  - UC2: Update Resource
  - UC3: Deactivate Resource
  - UC4: Reactivate Resource
  - UC5: Search Resources
  - UC6: View Resource Details

#### ❌ Vista de Implementação: **NÃO EXISTE**
#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 2 - Containers (System Decomposition)

#### 🧩 Vista Lógica: Componentes
- **`Level2/LogicalView/US2.2.12-Components.puml`**
  - Web UI (Browser/Client)
  - Resource API (REST Controller)
  - Resource Management (Business Logic)
  - Data Access (Repository)
  - Database (SQL Server)

#### 🔄 Vista Processos: Diagrama de Sequência
- **`Level2/ProcessView/US2212.puml`**
  - HTTP API calls (GET, POST, PUT, PATCH)
  - Database operations (SELECT, INSERT, UPDATE)
  - Error handling flows
  - Transaction boundaries

#### 📦 Vista de Implementação: Pacotes
- **`Level2/ImplementationView/US2.2.12-Packages.puml`**
  - PortManagement.Controllers
  - PortManagement.Domain
  - PortManagement.Infrastructure
  - External Frameworks (ASP.NET Core, EF Core)

#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 3 - Componentes (Component Level)

#### 🧩 Vista Lógica: Componentes
- **`Level3/LogicalView/US2.2.12-ResourceComponents.puml`**
  - Onion Architecture layers (vertical layout)
  - Domain Layer (Core): Resource aggregate, Value Objects
  - Application Layer: ResourceService
  - Interface Adapters: Controllers, DTOs, Repository interfaces
  - Infrastructure Layer: EF Core, DbContext, Repositories

#### 🔄 Vista Processos: Diagrama de Sequência
- **`Level3/ProcessView/US2.2.12-ResourceSequence.puml`**
  - Complete resource lifecycle
  - Creation with validations
  - Updates with property changes
  - Deactivation preserving audit trail
  - Search operations

#### 📦 Vista de Implementação: Pacotes de Classes
- **`Level3/ImplementationView/US2.2.12-ImplementationView.puml`**
  - Detailed package structure with subpackages
  - Class organization across layers
  - Framework dependencies
  - DDD building blocks

#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 4 - Código (Code Level)

#### 🧩 Vista Lógica: Componentes
- **`Level4/LogicalView/US2.2.12-Components.puml`**
  - Domain Layer components (Resource, Value Objects, Service, Repository interface)
  - Infrastructure Layer components (Repository implementation, DbContext)
  - Presentation Layer components (Controller)
  - Component relationships and dependencies

#### 🔄 Vista Processos: Diagrama de Sequência
- **`Level4/ProcessView/US2.2.12-CreateResource.puml`** - POST /api/resources
- **`Level4/ProcessView/US2.2.12-UpdateResource.puml`** - PUT /api/resources/{id}
- **`Level4/ProcessView/US2.2.12-DeactivateResource.puml`** - PATCH /api/resources/{id}/deactivate
- **`Level4/ProcessView/US2.2.12-GetResources.puml`** - GET /api/resources

#### 📦 Vista de Implementação: Class Diagram
- **`Level4/ImplementationView/US2.2.12-ClassStructure.puml`**
- **`Level4/CodeView/ResourceAggregate.puml`** (Alternative - more detailed)

#### ❌ Vista Física: **NÃO EXISTE**

---

## 📝 Diagram Summary by Level

| Level | Vista Lógica | Vista Processos | Vista Implementação | Vista Física | Use Cases |
|-------|-------------|----------------|-------------------|--------------|-----------|
| **1 - Contexto** | ✅ Componentes | ✅ SSD | ❌ | ❌ | ✅ 6 UC |
| **2 - Containers** | ✅ Componentes | ✅ Sequência | ✅ Pacotes | ❌ | - |
| **3 - Componentes** | ✅ Componentes | ✅ Sequência | ✅ Pacotes Classes | ❌ | - |
| **4 - Código** | ✅ Componentes | ✅ Sequência (4x) | ✅ Class Diagram | ❌ | - |

**Total de Diagramas:** 15 PlantUML files

---

## 📂 File Structure

```
US2.2.12_ResourceManagement/
├── Level1/
│   ├── LogicalView/
│   │   └── US2212-Components.puml
│   ├── ProcessView/
│   │   └── US2212.puml (SSD)
│   └── UseCases/
│       └── US2212-UseCases.puml
│
├── Level2/
│   ├── LogicalView/
│   │   └── US2.2.12-Components.puml
│   ├── ProcessView/
│   │   └── US2212.puml (Sequence)
│   └── ImplementationView/
│       └── US2.2.12-Packages.puml
│
├── Level3/
│   ├── LogicalView/
│   │   └── US2.2.12-ResourceComponents.puml
│   ├── ProcessView/
│   │   └── US2.2.12-ResourceSequence.puml
│   └── ImplementationView/
│       └── US2.2.12-ImplementationView.puml
│
├── Level4/
│   ├── LogicalView/
│   │   └── US2.2.12-Components.puml
│   ├── ProcessView/
│   │   ├── US2.2.12-CreateResource.puml
│   │   ├── US2.2.12-UpdateResource.puml
│   │   ├── US2.2.12-DeactivateResource.puml
│   │   └── US2.2.12-GetResources.puml
│   ├── ImplementationView/
│   │   └── US2.2.12-ClassStructure.puml
│   └── CodeView/
│       └── ResourceAggregate.puml
│
└── README.md
```

---

**Last Updated:** October 24, 2025  
**Version:** 3.0 (Excel-compliant structure)
