# Level 3 - Component Level

## Purpose

Level 3 provides a **detailed architectural view** showing the internal structure using Onion Architecture and Domain-Driven Design principles. This level is designed for **software architects and senior developers**.

## What's Included

### Logical View
- **Onion Architecture Components diagram** showing:
  - Domain Layer (Core): ShippingAgentOrganization aggregate, ShippingAgentRepresentative entity
  - Value Objects: OrganizationId, RepresentativeId, RepresentativeName, CredentialReference
  - Application Layer: ShippingAgentOrganizationService
  - Interface Adapters: Controllers, DTOs, Repository interfaces
  - Infrastructure Layer: EF Core repositories, DbContext

### Process View
- **Component-level Sequence Diagram** showing:
  - Complete lifecycle of organization operations
  - Service-Repository interactions
  - Aggregate creation and modification
  - Representative assignment logic
  - Transaction boundaries

### Implementation View
- **Detailed Package/Class Structure** showing:
  - Frontend (React components and services)
  - Controllers (REST API endpoints)
  - Domain packages (Aggregates, Entities, Value Objects)
  - Infrastructure packages (Repositories, DbContext, Configurations)
  - Dependencies and relationships

### Physical View
- **Deployment Architecture** showing:
  - Client workstation (Browser, React SPA, Auth0 SDK)
  - Application server (Kestrel, ASP.NET Core runtime)
  - Database server (SQL Server)
  - Network configuration and protocols

## Key Architectural Concepts

### Onion Architecture
- **Dependency Inversion:** Infrastructure depends on Domain, not vice versa
- **Domain Isolation:** Pure business logic with no framework dependencies
- **Testability:** Each layer can be tested independently

### Domain-Driven Design
- **Aggregate Root:** ShippingAgentOrganization controls consistency
- **Entity:** ShippingAgentRepresentative has identity within aggregate
- **Value Objects:** Immutable, self-validating objects
- **Repository Pattern:** Abstract data access
- **Unit of Work:** Transaction management

### Business Invariants
- TaxNumber uniqueness enforced
- At least one representative required
- Representative email uniqueness across system
- Representative phone uniqueness across system
- One-organization assignment rule

## Audience

- Software Architects
- Senior Developers
- Technical Team Leads
- Anyone implementing or extending the feature

## Next Level

For complete code-level details including class diagrams and implementation sequences, see **Level 4**.
