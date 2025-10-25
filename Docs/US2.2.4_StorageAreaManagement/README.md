# US 2.2.4 - Storage Area Management Documentation



## 📋 User Story## User Story

**US 2.2.4 - As a Port Authority Officer, I want to register and update storage areas, so that (un)loading and storage operations can be assigned to the correct locations.**

## 🎯 Overview

This documentation follows the **C4 Model** combined with the **4+1 Architectural View Model** according to the structure defined in the Excel guidelines.This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.


--------


## 📁 Documentation Structure (Excel-Based)## Documentation Structure

### Level 1 - Contexto (System Context)### Level 1 - Context Level (System Context)

High-level system interactions showing the Port Authority Officer interacting with the Port Management System.

#### 🧩 Vista Lógica: Componentes

- **`Level1/LogicalView/US2.2.4-Components.puml`**#### Process View

  - High-level system components
  - Port Authority Officer interaction with Storage Area Management
  - Database connection

#### 🔄 Vista Processos: SSD (System Sequence Diagram)

- **`Level1/ProcessView/US2.2.4.puml`**
  - Create Storage Area
  - Update Storage Area
  - Search Storage Area

#### 📝 Casos de Uso (Use Cases)

- **`Level1/UseCases/US2.2.4-UseCases.puml`**
  - UC1: Create Storage Area
  - UC2: Update Storage Area
  - UC3: Search Storage Area
  - UC4: View Storage Area Details

#### ❌ Vista de Implementação: **NÃO EXISTE**
#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 2 - Containers (System Decomposition)

#### 🧩 Vista Lógica: Componentes

- **`Level2/LogicalView/US2.2.4-Components.puml`**
  - Web UI (Browser/Client)
  - Storage Area API (REST Controller)
  - Storage Area Management (Business Logic)
  - Data Access (Repository)
  - Database (SQL Server)

#### 🔄 Vista Processos: Diagrama de Sequência

- **`Level2/ProcessView/US2.2.4.puml`**
  - HTTP API calls (GET, POST, PUT, PATCH)
  - Database operations (SELECT, INSERT, UPDATE)
  - Error handling flows
  - Transaction boundaries

#### 📦 Vista de Implementação: Pacotes

- **`Level2/ImplementationView/US2.2.4-Packages.puml`**
  - PortManagement.Controllers
  - PortManagement.Domain
  - PortManagement.Infrastructure
  - External Frameworks (ASP.NET Core, EF Core)

#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 3 - Componentes (Component Level)

#### 🧩 Vista Lógica: Componentes

- **`Level3/LogicalView/US2.2.4-StorageAreaComponents.puml`**
  - Onion Architecture layers (vertical layout)
  - Domain Layer (Core): Storage Area aggregate, Value Objects
  - Application Layer: StorageAreaService
  - Interface Adapters: Controllers, DTOs, Repository interfaces
  - Infrastructure Layer: EF Core, DbContext, Repositories

#### 🔄 Vista Processos: Diagrama de Sequência

- **`Level3/ProcessView/US2.2.4-StorageAreaSequence.puml`**
  - Complete Storage Area lifecycle
  - Creation with validations
  - Updates with property changes
  - Search operations

#### 📦 Vista de Implementação: Pacotes de Classes

- **`Level3/ImplementationView/US2.2.4-ImplementationView.puml`**
  - Detailed package structure with subpackages
  - Class organization across layers
  - Framework dependencies
  - DDD building blocks

#### 🖥️ Vista Física: 

- **`Level3/PhysicalView/US2.2.4-PhysicalView.puml`**
  - Deployment architecture overview
  - Client, Application Server, Database Server
  - Network configuration and connections

---

### Level 4 - Código (Code Level)

#### 🧩 Vista Lógica: Componentes

- **`Level4/LogicalView/US2.2.4-Components.puml`**
  - Domain Layer components (Storage Area, Value Objects, Service, Repository interface)
  - Infrastructure Layer components (Storage Area implementation, DbContext)
  - Presentation Layer components (Controller)
  - Component relationships and dependencies

#### 🔄 Vista Processos: Diagrama de Sequência

- **`Level4/ProcessView/US2.2.4-CreateStorageArea.puml`**
- **`Level4/ProcessView/US2.2.4-GetUpdateStorageArea.puml`**
- **`Level4/ProcessView/US2.2.4-SearchStorageArea.puml`**

#### 📦 Vista de Implementação: Class Diagram

- **`Level4/ImplementationView/US2.2.4-ClassStructure.puml`**
  - Complete class structure organized by packages
  - Controllers, Services, Repositories, Entities, Value Objects
  - All dependencies and implementations

#### 🖥️ Vista Física: 

- **`Level4/PhysicalView/US2.2.4-PhysicalView.puml`**
  - Detailed deployment architecture
  - Component-level deployment details
  - Database schema details with field types

---

## 📝 Diagram Summary by Level

| Level | Vista Lógica | Vista Processos | Vista Implementação | Vista Física | Use Cases |
|-------|-------------|----------------|-------------------|--------------|-----------|
| **1 - Contexto** | ✅ Componentes | ✅ SSD | ❌ | ❌ | ✅ 6 UC |
| **2 - Containers** | ✅ Componentes | ✅ Sequência | ✅ Pacotes | ❌ | - |
| **3 - Componentes** | ✅ Componentes | ✅ Sequência | ✅ Pacotes Classes | ✅ Deployment | - |
| **4 - Código** | ✅ Componentes | ✅ Sequência (4x) | ✅ Class Diagram | ✅ Deploy Details | - |

**Total de Diagramas:** 17 PlantUML files




## 📂 File Structure

```
US2.2.4_StorageAreaManagement/
├── Level1/
│   ├── LogicalView/
│   │   └── US2.2.4-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.4.puml (SSD)
│   └── UseCases/
│       └── US2.2.4-UseCases.puml
│
├── Level2/
│   ├── LogicalView/
│   │   └── US2.2.4-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.4.puml (Sequence)
│   └── ImplementationView/
│       └── US2.2.4-Packages.puml
│
├── Level3/
│   ├── LogicalView/
│   │   └── US2.2.4-StorageAreaComponents.puml
│   ├── ProcessView/
│   │   └── US2.2.4-StorageAreaSequence.puml
│   ├── ImplementationView/
│   │   └── US2.2.4-ImplementationView.puml
│   └── PhysicalView/
│       └── US2.2.4-PhysicalView.puml
│
├── Level4/
│   ├── LogicalView/
│   │   └── US2.2.4-Components.puml
│   ├── ProcessView/
│   │   ├── US2.2.4-CreateStorageArea.puml
│   │   ├── US2.2.4-UpdateStorageArea.puml
│   │   └── US2.2.4-GetSearchStorageArea.puml
│   ├── ImplementationView/
│   │   └── US2.2.4-ClassStructure.puml
│   ├── CodeView/
│   │   └── StorageAreaAggregate.puml
│   └── PhysicalView/
│       └── US2.2.4-PhysicalView.puml
│
└── README.md
```

---

**Last Updated:** October 25, 2025  
**Version:** 3.0 (Excel-compliant structure)