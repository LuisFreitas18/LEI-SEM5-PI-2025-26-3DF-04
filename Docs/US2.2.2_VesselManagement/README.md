# US 2.2.2 - Vessel Management Documentation



## 📋 User Story## User Story

**US 2.2.2 - As a Port Authority Officer, I want to register and update vessel records, so that valid vessels can be referenced in visit notifications.**

## 🎯 Overview

This documentation follows the **C4 Model** combined with the **4+1 Architectural View Model** according to the structure defined in the Excel guidelines.This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.


--------


## 📁 Documentation Structure (Excel-Based)## Documentation Structure

### Level 1 - Contexto (System Context)### Level 1 - Context Level (System Context)

High-level system interactions showing the Port Authority Officer interacting with the Port Management System.

#### 🧩 Vista Lógica: Componentes

- **`Level1/LogicalView/US2.2.2-Components.puml`**#### Process View

  - High-level system components
  - Port Authority Officer interaction with Vessel Management
  - Database connection

#### 🔄 Vista Processos: SSD (System Sequence Diagram)

- **`Level1/ProcessView/US2.2.2.puml`**
  - Create Vessel
  - Update Vessel
  - Search Vessel
  - Delete Vessel

#### 📝 Casos de Uso (Use Cases)

- **`Level1/UseCases/US2.2.2-UseCases.puml`**
  - UC1: Create Vessel
  - UC2: Update Vessel
  - UC3: Search Vessel
  - UC4: Delete Vessel
  - UC5: View Vessel Details

#### ❌ Vista de Implementação: **NÃO EXISTE**
#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 2 - Containers (System Decomposition)

#### 🧩 Vista Lógica: Componentes

- **`Level2/LogicalView/US2.2.2-Components.puml`**
  - Web UI (Browser/Client)
  - Vessel API (REST Controller)
  - Vessel Management (Business Logic)
  - Data Access (Repository)
  - Database (SQL Server)

#### 🔄 Vista Processos: Diagrama de Sequência

- **`Level2/ProcessView/US2.2.2.puml`**
  - HTTP API calls (GET, POST, PUT, PATCH)
  - Database operations (SELECT, INSERT, UPDATE)
  - Error handling flows
  - Transaction boundaries

#### 📦 Vista de Implementação: Pacotes

- **`Level2/ImplementationView/US2.2.2-Packages.puml`**
  - PortManagement.Controllers
  - PortManagement.Domain
  - PortManagement.Infrastructure
  - External Frameworks (ASP.NET Core, EF Core)

#### ❌ Vista Física: **NÃO EXISTE**

---

### Level 3 - Componentes (Component Level)

#### 🧩 Vista Lógica: Componentes

- **`Level3/LogicalView/US2.2.2-VesselComponents.puml`**
  - Onion Architecture layers (vertical layout)
  - Domain Layer (Core): Vessel aggregate, Value Objects
  - Application Layer: VesselService
  - Interface Adapters: Controllers, DTOs, Repository interfaces
  - Infrastructure Layer: EF Core, DbContext, Repositories

#### 🔄 Vista Processos: Diagrama de Sequência

- **`Level3/ProcessView/US2.2.2-VesselSequence.puml`**
  - Complete vessel lifecycle
  - Creation with validations
  - Updates with property changes
  - Search operations
  - Deletion

#### 📦 Vista de Implementação: Pacotes de Classes

- **`Level3/ImplementationView/US2.2.2-ImplementationView.puml`**
  - Detailed package structure with subpackages
  - Class organization across layers
  - Framework dependencies
  - DDD building blocks

#### 🖥️ Vista Física: 

- **`Level3/PhysicalView/US2.2.2-PhysicalView.puml`**
  - Deployment architecture overview
  - Client, Application Server, Database Server
  - Network configuration and connections

---

### Level 4 - Código (Code Level)

#### 🧩 Vista Lógica: Componentes

- **`Level4/LogicalView/US2.2.2-Components.puml`**
  - Domain Layer components (Vessel, Value Objects, Service, Repository interface)
  - Infrastructure Layer components (Dock implementation, DbContext)
  - Presentation Layer components (Controller)
  - Component relationships and dependencies

#### 🔄 Vista Processos: Diagrama de Sequência

- **`Level4/ProcessView/US2.2.2-CreateVessel.puml`** 
- **`Level4/ProcessView/US2.2.2-GetUpdateVessel.puml`** 
- **`Level4/ProcessView/US2.2.2-SearchVessel.puml`**

#### 📦 Vista de Implementação: Class Diagram

- **`Level4/ImplementationView/US2.2.2-ClassStructure.puml`**
  - Complete class structure organized by packages
  - Controllers, Services, Repositories, Entities, Value Objects
  - All dependencies and implementations

#### 🖥️ Vista Física: 

- **`Level4/PhysicalView/US2.2.2-PhysicalView.puml`**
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
US2.2.2_VesselManagement/
├── Level1/
│   ├── LogicalView/
│   │   └── US2.2.2-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.2.puml (SSD)
│   └── UseCases/
│       └── US2.2.2-UseCases.puml
│
├── Level2/
│   ├── LogicalView/
│   │   └── US2.2.2-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.2.puml (Sequence)
│   └── ImplementationView/
│       └── US2.2.2-Packages.puml
│
├── Level3/
│   ├── LogicalView/
│   │   └── US2.2.2-VesselComponents.puml
│   ├── ProcessView/
│   │   └── US2.2.2-VesselSequence.puml
│   ├── ImplementationView/
│   │   └── US2.2.2-ImplementationView.puml
│   └── PhysicalView/
│       └── US2.2.2-PhysicalView.puml
│
├── Level4/
│   ├── LogicalView/
│   │   └── US2.2.2-Components.puml
│   ├── ProcessView/
│   │   ├── US2.2.2-CreateVessel.puml
│   │   ├── US2.2.2-UpdateVessel.puml
│   │   └── US2.2.2-GetSearchVessel.puml
│   ├── ImplementationView/
│   │   └── US2.2.2-ClassStructure.puml
│   ├── CodeView/
│   │   └── VesselAggregate.puml
│   └── PhysicalView/
│       └── US2.2.2-PhysicalView.puml
│
└── README.md
```

---

**Last Updated:** October 25, 2025  
**Version:** 3.0 (Excel-compliant structure)