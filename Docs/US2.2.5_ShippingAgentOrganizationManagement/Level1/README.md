# Level 1 - Context Level

## Purpose

Level 1 provides the **highest-level view** of the Shipping Agent Organization Management feature within the Port Management System. This level is designed for **business stakeholders, executives, and non-technical audiences**.

## What's Included

### Logical View
- **Components diagram** showing the main system actors and their interactions
- Port Authority Officer as the primary user
- React SPA frontend
- Backend API
- Database

### Process View
- **System Sequence Diagram (SSD)** showing the main user interactions:
  - Create organization with representatives
  - Update organization
  - Delete organization  
  - Add representative to organization
  - Search/filter organizations

### Use Cases
- **Use Case diagram** documenting:
  - UC1: Create Shipping Agent Organization
  - UC2: Update Organization
  - UC3: Delete Organization
  - UC4: Add Representative
  - UC5: Search Organizations

## Key Concepts

- **ShippingAgentOrganization:** Legal entities authorized to operate in the port
- **Representatives:** Individual agents who act on behalf of the organization
- **Business Rules:**
  - TaxNumber must be unique
  - At least one representative required
  - Representative email and phone must be unique across system

## Audience

- Business Stakeholders
- Product Owners
- Project Managers
- Executives
- Anyone needing a high-level understanding

## Next Level

For more technical detail about system containers and interactions, see **Level 2**.
