# Level 4 - Code Level

## Purpose

Level 4 provides the **most detailed, code-level view** of the Shipping Agent Organization Management implementation. This level is designed for **developers actively implementing or maintaining the code**.

## What's Included

### Logical View
- **Detailed Component diagram** showing:
  - Domain Layer components with all methods
  - Service layer orchestration
  - Repository interfaces and implementations
  - All dependencies

### Process View (Detailed Sequences)
1. **Create Organization** (`US2.2.5-CreateOrganization.puml`)
   - Complete validation flow (TaxNumber, Email, Phone)
   - Representative creation with CredentialReference
   - Organization aggregate creation
   - Representative assignment (one-org rule)
   - Transaction commit

2. **Update Organization** (`US2.2.5-UpdateOrganization.puml`)
   - Get existing organization
   - Individual property updates
   - Representative management (add/remove)
   - Transaction management

3. **Get and Search** (`US2.2.5-GetSearchOrganizations.puml`)
   - Get all with eager loading
   - Get by ID
   - Search with filters (repository-level)
   - DTO mapping

### Implementation View
- **Complete Class Structure** (`US2.2.5-ClassStructure.puml`)
  - Frontend (React components, TypeScript services)
  - Controllers with all endpoints
  - Domain classes (Aggregate, Entity, Value Objects)
  - Services with all methods
  - Repositories (interfaces and implementations)
  - DTOs for all operations
  - Infrastructure (DbContext, Configurations)

### Code View
- **Aggregate Details** (`ShippingAgentOrganizationAggregate.puml`)
  - ShippingAgentOrganization aggregate root
  - ShippingAgentRepresentative entity
  - All value objects
  - Methods and properties
  - Business rule validations
  - Relationships

### Physical View
- **Detailed Deployment** (`US2.2.5-PhysicalView.puml`)
  - Component-level deployment
  - Database schema details
  - Connection strings and ports
  - Infrastructure components

## Implementation Details

### Domain Model

**ShippingAgentOrganization (Aggregate Root)**
- Properties: Id, LegalName, AlternativeName, Address, TaxNumber, Representatives (list)
- Methods: AddRepresentative(), RemoveRepresentative()
- Validations: TaxNumber format, At least one representative

**ShippingAgentRepresentative (Entity)**
- Properties: Id, Name (VO), Credential (VO), OrganizationId, Active
- Methods: AssignToOrganization(), UpdateName(), UpdateCredential(), Deactivate(), Activate()
- Validations: Cannot belong to multiple organizations

**Value Objects**
- RepresentativeName: Validates name format
- CredentialReference: CitizenId, Nationality, Email (unique), PhoneNumber (unique)
- OrganizationId: GUID-based identity
- RepresentativeId: GUID-based identity

### Key Methods

**Service Layer:**
- `CreateOrganizationAsync(dto)` - Full validation, creation, assignment
- `UpdateAsync(id, dto)` - Update organization properties
- `AddRepresentativeAsync(orgId, repDto)` - Add representative with validations
- `GetByIdAsync(id)` - Get with representatives
- `SearchAsync(legalName, altName, taxNumber)` - Repository-level search

**Repository Layer:**
- `ExistsWithTaxNumberAsync(taxNumber)` - Uniqueness check
- `GetByIdWithRepresentativesAsync(id)` - Eager loading
- `GetAllWithRepresentativesAsync()` - Eager loading all
- `SearchAsync(...)` - Filtered query

## Database Schema

```sql
ShippingAgentOrganizations
- Id (uniqueidentifier, PK)
- LegalName (nvarchar(200), required)
- AlternativeName (nvarchar(200), required)
- Address (nvarchar(300), required)
- TaxNumber (nvarchar(50), required, unique)

ShippingAgentRepresentatives
- Id (uniqueidentifier, PK)
- Name (nvarchar(150), required)
- CitizenId (nvarchar(50), required)
- Nationality (nvarchar(100), required)
- Email (nvarchar(150), required, unique)
- PhoneNumber (nvarchar(20), required, unique)
- OrganizationId (uniqueidentifier, FK, required)
- Active (bit, required)

Indexes:
- IX_TaxNumber (unique) on Organizations
- IX_Email (unique) on Representatives
- IX_PhoneNumber (unique) on Representatives
- IX_OrganizationId on Representatives

Constraints:
- FK_Representatives_Organizations (cascade delete)
```

## Audience

- Developers (primary)
- Code Reviewers
- QA Engineers (for test scenarios)
- Maintainers

## Usage

These diagrams serve as:
- **Implementation reference** for new developers
- **Documentation** for code reviews
- **Test scenario source** for QA
- **Maintenance guide** for bug fixes and enhancements
