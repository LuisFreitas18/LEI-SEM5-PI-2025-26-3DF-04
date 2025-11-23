# Level 1 - Context Level

## US 2.2.2 - Vessel Management

This level provides a high-level view of the system context, showing how external actors interact with the Port Management System.

---

## 📋 Contents

### Process View
- **`ProcessView/US2.2.2.puml`** - System Sequence Diagram (SSD)
  - Shows the main interactions between Port Authority Officer and the system
  - Covers all CRUD operations for vessel management
  - Includes search and filter operations

### Use Cases
- **`UseCases/US2.2.2-UseCases.puml`** - Use Case Diagram
  - UC1: Create Vessel
  - UC2: Update Vessel
  - UC3: Delete Vessel
  - UC4: Search Vessels
  - UC5: View Vessel Details

### Logical View
- **`LogicalView/US2.2.2-Components.puml`** - High-Level Components
  - Shows main system components
  - Port Authority Officer interaction
  - System boundaries

---

## 🎯 Purpose

This level is designed for **business stakeholders** and **non-technical users** who need to understand:
- What the system does
- Who uses it
- What business value it provides
- High-level functionality

---

## 🔑 Key Concepts

### Actors
- **Port Authority Officer:** Primary user who manages vessel records

### System
- **Port Management System:** The system being documented

### Main Operations
1. **Create Vessel:** Register new vessel with IMO number, name, owner, and personnel
2. **Update Vessel:** Modify existing vessel information
3. **Delete Vessel:** Remove vessel from system (hard delete)
4. **Search Vessels:** Find vessels by IMO number, name, or owner
5. **View Details:** Display complete vessel information including personnel

---

## 📊 Stakeholder Value

- **Port Authority Officers:** Efficiently manage vessel registry
- **Port Management:** Maintain accurate vessel database
- **Compliance:** Track vessel information for regulatory requirements
- **Operations:** Enable vessel visit scheduling and management

---

**Navigation:**
- **Up:** [Main Documentation](../README.md)
- **Next:** [Level 2 - Container Level](../Level2/README.md)
