# Level 2 - Container Level

## US 2.2.2 - Vessel Management

This level shows the decomposition of the Port Management System into containers (applications/services) and their interactions.

---

## 📋 Contents

### Logical View
- **`LogicalView/US2.2.2-Components.puml`** - Container Diagram
  - Web UI (React SPA)
  - REST API (ASP.NET Core)
  - Application Logic (VesselService)
  - Data Access (Repository)
  - Database (SQL Server)

### Process View
- **`ProcessView/US2.2.2.puml`** - Container-Level Sequence Diagram
  - HTTP requests and responses
  - API endpoint calls
  - Database operations
  - Error handling flows
  - Transaction boundaries

### Implementation View
- **`ImplementationView/US2.2.2-Packages.puml`** - Package Structure
  - PortManagement.Controllers
  - PortManagement.Domain.Vessels.VesselRecords
  - PortManagement.Infrastructure.Vessels.VesselRecords
  - External frameworks (ASP.NET Core, EF Core)

---

## 🎯 Purpose

This level is designed for **solution architects** and **technical leads** who need to understand:
- System decomposition into containers
- Communication patterns between containers
- Technology choices for each container
- Integration points and protocols

---

## 🏗️ Container Overview

### Frontend Container
- **Technology:** React (JavaScript/TypeScript)
- **Purpose:** User interface for vessel management
- **Communication:** REST API calls via Axios
- **Authentication:** JWT Bearer tokens

### Backend Container
- **Technology:** ASP.NET Core 5.0+
- **Purpose:** Business logic and API endpoints
- **Communication:** HTTP/HTTPS (REST)
- **Port:** 5000 (HTTP), 5001 (HTTPS)

### Application Service Layer
- **Technology:** C# Domain Services
- **Purpose:** Orchestrate use cases
- **Component:** VesselService

### Data Access Layer
- **Technology:** Entity Framework Core
- **Purpose:** Database abstraction
- **Component:** VesselRepository

### Database Container
- **Technology:** SQL Server
- **Purpose:** Persistent data storage
- **Location:** 192.168.1.66:1433
- **Database:** PortManagementDB

---

## 🔄 Key Interactions

### Create Vessel Flow
1. User fills form in React SPA
2. POST request to `/api/vessels`
3. VesselService validates IMO number uniqueness
4. VesselService validates VesselType reference
5. VesselRepository inserts into database
6. Transaction committed
7. Response returned to client

### Update Vessel Flow
1. User edits vessel in React SPA
2. PUT request to `/api/vessels/{id}`
3. VesselService retrieves existing vessel
4. Validates IMO number uniqueness (except current)
5. Applies changes via Change methods
6. Transaction committed
7. Updated vessel returned

### Search Vessels Flow
1. User enters search criteria
2. GET request to `/api/vessels?name=...&owner=...`
3. VesselRepository filters vessels
4. Results returned to client
5. React displays vessel list

---

## 🔒 Security Considerations

- **Authentication:** JWT Bearer tokens from Auth0
- **Authorization:** Role-based access control
  - PortAuthorityOfficer: Full access
  - ShippingAgentRepresentative: Read-only
  - Administrator: Full access
- **HTTPS:** Encrypted communication in production
- **CORS:** Configured for SPA domain

---

## 📊 Technology Decisions

| Container | Technology | Justification |
|-----------|-----------|---------------|
| Frontend | React | Modern SPA framework, component-based |
| Backend | ASP.NET Core | Cross-platform, high performance |
| ORM | EF Core | Type-safe, LINQ support, migrations |
| Database | SQL Server | ACID compliance, enterprise-grade |
| API Style | REST | Standard, stateless, cacheable |

---

**Navigation:**
- **Up:** [Main Documentation](../README.md)
- **Previous:** [Level 1 - Context](../Level1/README.md)
- **Next:** [Level 3 - Component Level](../Level3/README.md)
