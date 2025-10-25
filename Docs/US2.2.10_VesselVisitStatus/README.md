# US 2.2.10 - View Vessel Visit Notification Status

## User Story
**As a Shipping Agent Representative**, I want to view the status of all my submitted Vessel Visit Notifications (in progress, pending, approved with current dock assignment, or rejected with reason), so that I am always informed about the decisions of the Port Authority.

## Acceptance Criteria
- The Shipping Agent Representative may also view the status of Vessel Visit Notifications submitted by other representatives working for the same shipping agent organization.
- Vessel Visit Notifications must be searchable and filterable by vessel, status, representative and time.
- Display complete status information: InProgress, Submitted, Approved (with dock), Rejected (with reason).
- Show decision logs and timestamps for all status changes.
- Real-time status updates when Port Authority makes decisions.

## Implementation Details

### Endpoints
- **GET** `/api/vesselvisits?vessel=&status=&representative=&eta=&etd=`
- **GET** `/api/vesselvisits/by-representative-organization/{representativeId}`
- **GET** `/api/vesselvisits/{id}`

### Controller
- `VesselVisitsController.GetAll()` with query filters
- `VesselVisitsController.GetByRepresentativeId(Guid representativeId)`
- `VesselVisitsController.GetGetById(Guid id)`

### Service Layer
- `VesselVisitService.SearchAsync(vessel, status, representative, eta, etd)`
- `VesselVisitService.GetAllFromMyShippingAgentOrganizationAsync(representativeId)`
- `VesselVisitService.GetByIdAsync(id)`

### Domain
- `VesselVisit` aggregate with status property
- `VisitStatusEnum`: InProgress, Submitted, Approved, Rejected
- `DecisionLog` value object for audit trail
- Shipping agent organization grouping

### Database
- Queries `VesselVisits` table with filters
- Joins with `ShippingAgentRepresentatives` and `ShippingAgentOrganizations`
- Includes related entities: Vessel, Dock, DecisionLogs

## Architecture Views

### Level 1 - Context
- **Logical View**: [US2.2.10-Context.puml](Level1/LogicalView/US2.2.10-Context.puml) - System context with Shipping Agent Representative
- **Process View**: [US2.2.10-SSD.puml](Level1/ProcessView/US2.2.10-SSD.puml) - System Sequence Diagram showing search and filter operations
- **Use Cases**: [US2.2.10-UseCases.puml](Level1/UseCases/US2.2.10-UseCases.puml) - View status scenarios with filters

### Level 2 - Containers
- **Logical View**: [US2.2.10-Containers.puml](Level2/LogicalView/US2.2.10-Containers.puml) - Application components (Controller, Service, Repository)
- **Process View**: [US2.2.10-Sequence.puml](Level2/ProcessView/US2.2.10-Sequence.puml) - Sequence diagram with API interactions
- **Implementation View**: [US2.2.10-Packages.puml](Level2/ImplementationView/US2.2.10-Packages.puml) - Package structure and dependencies

### Level 3 - Components
- **Logical View**: [US2.2.10-Components.puml](Level3/LogicalView/US2.2.10-Components.puml) - Internal component structure with Clean Architecture
- **Process View**: [US2.2.10-SearchSequence.puml](Level3/ProcessView/US2.2.10-SearchSequence.puml) - Detailed search sequence with filters
- **Implementation View**: [US2.2.10-ClassPackages.puml](Level3/ImplementationView/US2.2.10-ClassPackages.puml) - Class organization in packages
- **Physical View**: [US2.2.10-PhysicalView.puml](Level3/PhysicalView/US2.2.10-PhysicalView.puml) - Deployment architecture

### Level 4 - Code
- **Logical View**: [US2.2.10-DetailedComponents.puml](Level4/LogicalView/US2.2.10-DetailedComponents.puml) - Detailed component structure with all methods
- **Process View**: [US2.2.10-DetailedSequence.puml](Level4/ProcessView/US2.2.10-DetailedSequence.puml) - Method-level sequence with SQL queries
- **Implementation View**: [US2.2.10-ClassDiagram.puml](Level4/ImplementationView/US2.2.10-ClassDiagram.puml) - Complete class diagram with all methods and properties
- **Physical View**: [US2.2.10-PhysicalView.puml](Level4/PhysicalView/US2.2.10-PhysicalView.puml) - Database schema with indexes and relationships
