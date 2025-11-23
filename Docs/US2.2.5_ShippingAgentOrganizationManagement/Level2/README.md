# Level 2 - Container Level

## Purpose

Level 2 provides a **container-level view** showing how the Shipping Agent Organization Management feature is decomposed into major system components. This level is designed for **solution architects and technical leads**.

## What's Included

### Logical View
- **Container Components diagram** showing:
  - React SPA (Frontend)
  - ASP.NET Core API (Backend)
  - ShippingAgentOrganizationService (Application Logic)
  - Repositories (Data Access)
  - SQL Server Database

### Process View
- **Detailed Sequence Diagram** showing:
  - Complete HTTP request/response flows
  - All CRUD operations (Create, Read, Update, Delete)
  - Database transactions
  - Validation flows (TaxNumber, Email, Phone uniqueness)
  - Error handling scenarios
  - Representative assignment logic

### Implementation View
- **Package diagram** showing high-level code organization:
  - Controllers package
  - Domain package
  - Infrastructure package
  - Dependencies between packages

## Key Technical Concepts

- **RESTful API:** HTTP endpoints for organization management
- **Database Operations:** SQL queries and transactions
- **Validation:** TaxNumber uniqueness, Representative email/phone uniqueness
- **Business Logic:** At least one representative rule, one-organization assignment
- **Error Handling:** 404 Not Found, 409 Conflict, 400 Bad Request

## Audience

- Solution Architects
- Technical Leads
- Senior Developers
- System Integrators

## Next Level

For detailed component architecture and onion architecture layers, see **Level 3**.
