# US 2.2.9 - Change/Complete Vessel Visit Notification

## User Story
**As a Shipping Agent Representative**, I want to change / complete a Vessel Visit Notification while it is still in progress, so that I can correct errors or withdraw requests if necessary.

## Acceptance Criteria
- Status can be maintained "in progress" or changed to "submitted / approval pending" by the representative.
- Only the representative who created the notification (or representatives from the same shipping agent organization) can modify it.
- Modifications are only allowed while the visit status is "InProgress".
- All fields of the vessel visit can be updated: ETA, ETD, cargo manifests, staff members, resources.
- The representative can submit the visit for approval (changing status to "Submitted").
- System validates all changes before persisting.

## Implementation Details

### Endpoint
- **PUT** `/api/vesselvisits/{id}`

### Controller
- `VesselVisitsController.Update(Guid id, VesselVisitDto dto)`

### Service Layer
- `VesselVisitService.UpdateAsync(Guid id, VesselVisitDto dto)`

### Domain
- `VesselVisit` aggregate with change methods
- Validates that only "InProgress" visits can be modified
- Ensures data integrity (ETA before ETD, valid cargo manifests)

### Database
- Updates `VesselVisits` table
- Preserves visit history and logs

## Architecture Views

### Level 1 - Context
- Logical View: System components
- Process View: System Sequence Diagram
- Use Cases: Update visit scenarios

### Level 2 - Containers
- Logical View: Application components
- Process View: Sequence diagram with API
- Implementation View: Package structure

### Level 3 - Components
- Logical View: Internal components
- Process View: Detailed sequence diagram
- Implementation View: Class packages
- Physical View: Deployment architecture

### Level 4 - Code
- Logical View: Detailed components
- Process View: Method-level sequence
- Implementation View: Class diagram
- Physical View: Database schema
