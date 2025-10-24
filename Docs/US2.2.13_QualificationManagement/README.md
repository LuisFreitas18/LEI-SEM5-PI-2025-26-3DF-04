# US 2.2.13 - Qualification Management

## Overview
This User Story implements the management of staff qualifications in the Port Management System, allowing HR administrators to create, update, and search qualifications in the system catalogue.

## Documentation Structure

This documentation follows the **C4 Model** combined with the **4+1 Architectural Views** approach, implementing **Hexagonal Architecture (Ports & Adapters)** and **Onion Architecture** principles.

### Architectural Principles

#### Ports & Adapters (Hexagonal Architecture)
- **Ports**: Interfaces defined in the domain/application layer (e.g., `IQualificationRepository`, `IUnitOfWork`)
- **Adapters**: Concrete implementations in the infrastructure layer (e.g., `QualificationRepository`, `UnitOfWork`)
- **Dependency Rule**: Dependencies point inward - infrastructure depends on domain, never the reverse

#### Onion Architecture Layers
1. **Domain Layer** (Core): Entities, Value Objects, Domain Logic
2. **Application Layer**: Services, Use Cases, Application Logic
3. **Interface Adapters Layer**: Controllers, DTOs, Repository Implementations
4. **Frameworks & Drivers Layer**: Database, Web Framework, External Services

### Level 1 - System Context
**Perspective:** High-level system overview

- **Logical View:**
  - `LogicalView/US2213-Context.puml` - System context diagram showing Qualification Management within the Port Management System
  
- **Process View:**
  - `ProcessView/US2213.puml` - System Sequence Diagram (SSD) showing high-level interactions
  
- **Use Cases:**
  - `UseCases/US2213-UseCases.puml` - Use case diagram with all qualification management scenarios

### Level 2 - Container Level
**Perspective:** System decomposition into containers (applications/services)

- **Logical View:**
  - `LogicalView/US2.2.13-Containers.puml` - Container diagram showing Web UI, API, Business Logic, Data Access, and Database
  
- **Process View:**
  - `ProcessView/US2213.puml` - Detailed sequence diagram with HTTP calls and database operations
  
- **Implementation View:**
  - `ImplementationView/US2.2.13-Packages.puml` - Package dependencies (Controllers, Domain, Infrastructure)
  
- **Physical View:**
  - `PhysicalView/US2.2.13-PhysicalView.puml` - 3-tier deployment architecture (Client, Application Server, Database Server)

### Level 3 - Component Level
**Perspective:** Internal structure of containers

- **Logical View:**
  - `LogicalView/US2.2.13-QualificationComponents.puml` - Onion Architecture with Ports & Adapters pattern
  - `LogicalView/N3-VL-QualificationDomain.puml` - Domain model with aggregate relationships
  
- **Process View:**
  - `ProcessView/US2.2.13-QualificationSequence.puml` - Create qualification sequence (simplified)
  
- **Implementation View:**
  - `ImplementationView/US2.2.13-ImplementationView.puml` - Implementation packages and dependencies
  
- **Physical View:**
  - `PhysicalView/US2.2.13-PhysicalView.puml` - Deployment with runtime components and database schema

### Level 4 - Code Level
**Perspective:** Class and code structure details

- **Logical View:**
  - `LogicalView/US2.2.13-Components.puml` - Component relationships at code level
  
- **Code View:**
  - `CodeView/QualificationAggregate.puml` - Complete class diagram with all domain, application, and infrastructure classes
  
- **Implementation View:**
  - `ImplementationView/US2.2.13-ClassStructure.puml` - Detailed class structure with methods, properties, and dependencies
  
- **Process View:**
  - `ProcessView/US2.2.13-CreateQualification.puml` - Create qualification detailed sequence
  - `ProcessView/US2.2.13-UpdateQualification.puml` - Update qualification detailed sequence
  - `ProcessView/US2.2.13-GetQualifications.puml` - Get all qualifications sequence
  - `ProcessView/US2.2.13-GetQualificationByCode.puml` - Get single qualification sequence
  
- **Physical View:**
  - `PhysicalView/US2.2.13-PhysicalView.puml` - Detailed deployment with all runtime and infrastructure components

## Domain Model

### Aggregate
- **Qualification** (Aggregate Root)
  - Identity: `QualificationCode` (e.g., "CRANE_OP", "FORKLIFT")
  - Property: `QualificationName` (max 150 characters)

### Value Objects
- **QualificationCode**
  - Format: Uppercase letters and underscores
  - Validates and normalizes input
  - Used as entity identifier
  
- **QualificationName**
  - String value with max 150 characters
  - Required field
  - Immutable

### Repository Interface
- **IQualificationRepository** (Port - Interface in Domain/Application Layer)
  - `GetAllAsync()` - Retrieve all qualifications
  - `GetByCodeAsync(code)` - Get qualification by code
  - `AddAsync(qualification)` - Create new qualification
  - `ExistsWithCodeAsync(code)` - Check code uniqueness
  - `ExistsWithCodeExceptIdAsync(code, excludeId)` - Check uniqueness for updates
  - `SearchByCodeOrNameAsync(term)` - Search by code or name pattern

### Repository Implementation
- **QualificationRepository** (Adapter - Implementation in Infrastructure Layer)
  - Implements `IQualificationRepository` port
  - Uses Entity Framework Core for data access
  - Depends on `PortManagementDbContext`
  - No business logic - only data access

### Service
- **QualificationService**
  - Orchestrates use cases
  - Enforces business rules
  - Manages transactions via Unit of Work
  - Maps between domain objects and DTOs

### DTOs
- **CreatingQualificationDto**
  - `Code` (string)
  - `Name` (string)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/qualifications` | Get all qualifications |
| GET | `/api/qualifications?search={term}` | Search qualifications by code or name |
| GET | `/api/qualifications/{code}` | Get qualification by code |
| POST | `/api/qualifications` | Create new qualification |
| PUT | `/api/qualifications/{code}` | Update existing qualification |

## Business Rules

1. **Code Uniqueness**: Qualification codes must be unique across the system
2. **Code Format**: Codes must be uppercase with underscores (e.g., "CRANE_OP")
3. **Name Length**: Qualification name cannot exceed 150 characters
4. **Required Fields**: Both code and name are mandatory
5. **Immutability**: Code can be updated but uniqueness must be preserved

## Technology Stack

- **Framework**: ASP.NET Core 8.0
- **ORM**: Entity Framework Core
- **Database**: SQL Server (Logistics schema)
- **Architecture**: Hexagonal Architecture (Ports & Adapters) + Onion Architecture (DDD)
- **Patterns**: Repository (Port), Adapter, Unit of Work, Aggregate Root

## Key Architectural Decisions

### Dependency Inversion
- Domain layer defines **ports** (interfaces): `IQualificationRepository`, `IUnitOfWork`
- Infrastructure layer implements **adapters**: `QualificationRepository`, `UnitOfWork`
- Application services depend on ports, not concrete implementations
- Enables testability and flexibility

### Layer Separation
```
┌─────────────────────────────────────────┐
│   Frameworks & Drivers (External)      │  ← Database, Web Server
├─────────────────────────────────────────┤
│   Interface Adapters (Implements)      │  ← Controllers, Repositories (Adapters)
├─────────────────────────────────────────┤
│   Application (Business Logic)         │  ← Services, Ports (Interfaces)
├─────────────────────────────────────────┤
│   Domain (Core)                         │  ← Entities, Value Objects
└─────────────────────────────────────────┘
        ↑ Dependencies point inward ↑
```

### Ports vs Adapters
- **Port** (`IQualificationRepository`): Interface defined by application needs
- **Adapter** (`QualificationRepository`): Implementation that adapts infrastructure to port
- Application layer is independent of infrastructure details

## References

- US 2.2.12 (Resource Management) - Similar structure
- C4 Model: https://c4model.com/
- 4+1 Architectural Views (Kruchten)
- Domain-Driven Design (Evans)
