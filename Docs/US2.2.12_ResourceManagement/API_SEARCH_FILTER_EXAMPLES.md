# US 2.2.12 - Resource Management API - Search & Filter Examples

## 📋 Requirement Compliance

**Original Requirement:**
> "Resources must be searchable and filterable by **code**, **description**, **kind of resource**, **status**."

## ✅ Implementation Status

| Filter | Status | Implementation | Example |
|--------|--------|----------------|---------|
| **Code** | ✅ Implemented | `?search=CRANE` | Searches in code field |
| **Description** | ✅ Implemented | `?search=Mobile` | Searches in description field |
| **Kind of Resource** | ✅ **NEW!** | `?kind=crane` or `?kind=truck` | Filters by resource type |
| **Status** | ✅ Implemented | `?status=Active` | Filters by resource status |

---

## 🌐 API Endpoint

```http
GET /api/resources
```

### Query Parameters

| Parameter | Type | Required | Values | Description |
|-----------|------|----------|--------|-------------|
| `search` | string | No | Any text | Searches in **code** OR **description** fields |
| `kind` | string | No | `crane`, `truck` | Filters by **kind of resource** |
| `status` | string | No | `Active`, `Inactive`, `Maintenance` | Filters by **resource status** |

**Note:** All filters can be combined for advanced searches.

---

## 📚 Usage Examples

### 1. Search by Code or Description

#### Example 1.1: Search by Code
```http
GET /api/resources?search=CRANE
```
**Returns:** All resources with "CRANE" in their code or description.

#### Example 1.2: Search by Description
```http
GET /api/resources?search=Mobile
```
**Returns:** All resources with "Mobile" in their code or description.

---

### 2. Filter by Kind of Resource

#### Example 2.1: Get All Cranes (Static + Movable)
```http
GET /api/resources?kind=crane
```
**Returns:** 
- Static cranes: `STS_Crane` (Ship-To-Shore Cranes)
- Movable cranes: `YardCrane` (Yard Cranes)

**Example Response:**
```json
[
  {
    "code": "STS-CRANE-01",
    "typeName": "STS_Crane",
    "isMovable": false,
    "status": "Active"
  },
  {
    "code": "YARD-CRANE-02",
    "typeName": "YardCrane",
    "isMovable": true,
    "status": "Active"
  }
]
```

#### Example 2.2: Get All Trucks
```http
GET /api/resources?kind=truck
```
**Returns:** All truck resources (movable only).

**Example Response:**
```json
[
  {
    "code": "TRUCK-01",
    "typeName": "Truck",
    "isMovable": true,
    "status": "Active",
    "truckContainersPerTrip": 2,
    "truckAverageSpeedPerHour": 25.0
  }
]
```

---

### 3. Filter by Status

#### Example 3.1: Get Active Resources
```http
GET /api/resources?status=Active
```

#### Example 3.2: Get Inactive Resources
```http
GET /api/resources?status=Inactive
```

#### Example 3.3: Get Resources Under Maintenance
```http
GET /api/resources?status=Maintenance
```

---

### 4. Combined Filters (Advanced Search)

#### Example 4.1: Active Cranes Only
```http
GET /api/resources?kind=crane&status=Active
```
**Returns:** All crane resources that are currently active.

#### Example 4.2: Inactive Trucks
```http
GET /api/resources?kind=truck&status=Inactive
```
**Returns:** All truck resources that have been deactivated.

#### Example 4.3: Search for Active Cranes with "STS" in Code
```http
GET /api/resources?search=STS&kind=crane&status=Active
```
**Returns:** Active STS cranes matching the search term.

**Example Response:**
```json
[
  {
    "code": "STS-CRANE-01",
    "description": "Ship-To-Shore Crane - Dock A",
    "typeName": "STS_Crane",
    "isMovable": false,
    "status": "Active",
    "craneContainersPerHour": 30.0
  }
]
```

#### Example 4.4: Search Maintenance Trucks in Mobile Area
```http
GET /api/resources?search=Mobile&kind=truck&status=Maintenance
```

---

## 🎯 Kind of Resource Mapping

### Simplified Classification

| Kind | Resource Types Included | Description |
|------|------------------------|-------------|
| **`crane`** | `STS_Crane` (static)<br>`YardCrane` (movable) | All types of cranes used in port operations |
| **`truck`** | `Truck` (movable) | Transport trucks for container movement |

### Implementation Details

```csharp
// In ResourceService.cs
if (kindLower == "crane")
{
    // Include both static cranes (STS_Crane) and movable cranes (YardCrane)
    resources = resources.Where(r => 
        (r.Type.IsMovable && r.Type.MovableType == MovableResourceType.YardCrane) ||
        (!r.Type.IsMovable && r.Type.StaticType == StaticResourceType.STS_Crane)
    ).ToList();
}
else if (kindLower == "truck")
{
    resources = resources.Where(r => 
        r.Type.IsMovable && 
        r.Type.MovableType == MovableResourceType.Truck
    ).ToList();
}
```

---

## 🔄 Full API Response Example

### Request
```http
GET /api/resources?kind=crane&status=Active
```

### Response (200 OK)
```json
[
  {
    "id": "STS-CRANE-01",
    "code": "STS-CRANE-01",
    "description": "Ship-To-Shore Crane - Main Terminal",
    "typeName": "STS_Crane",
    "isMovable": false,
    "craneContainersPerHour": 30.0,
    "truckContainersPerTrip": null,
    "truckAverageSpeedPerHour": null,
    "status": "Active",
    "setupTimeSeconds": 300,
    "formattedSetupTime": "00:05:00",
    "requiredQualifications": [
      "CRANE-OPERATOR"
    ],
    "assignedDockIds": [
      "d7f8c123-4567-89ab-cdef-1234567890ab"
    ],
    "vesselVisitIds": [],
    "assignedDocksDisplay": "Dock A"
  },
  {
    "id": "YARD-CRANE-02",
    "code": "YARD-CRANE-02",
    "description": "Mobile Yard Crane - Storage Area B",
    "typeName": "YardCrane",
    "isMovable": true,
    "craneContainersPerHour": 25.0,
    "truckContainersPerTrip": null,
    "truckAverageSpeedPerHour": null,
    "status": "Active",
    "setupTimeSeconds": 180,
    "formattedSetupTime": "00:03:00",
    "requiredQualifications": [
      "CRANE-OPERATOR",
      "MOBILE-EQUIPMENT"
    ],
    "assignedDockIds": [
      "e8f9d234-5678-90bc-def0-234567890bcd"
    ],
    "vesselVisitIds": [],
    "assignedDocksDisplay": "Dock B, Dock C"
  }
]
```

---

## 🧪 Testing the API

### Using cURL

```bash
# Get all cranes
curl -X GET "http://localhost:5000/api/resources?kind=crane"

# Get active trucks
curl -X GET "http://localhost:5000/api/resources?kind=truck&status=Active"

# Search for resources with "MOBILE" and filter by crane type
curl -X GET "http://localhost:5000/api/resources?search=MOBILE&kind=crane"
```

### Using PowerShell (Invoke-RestMethod)

```powershell
# Get all cranes
Invoke-RestMethod -Uri "http://localhost:5000/api/resources?kind=crane" -Method Get

# Get active trucks
Invoke-RestMethod -Uri "http://localhost:5000/api/resources?kind=truck&status=Active" -Method Get

# Search with multiple filters
Invoke-RestMethod -Uri "http://localhost:5000/api/resources?search=STS&kind=crane&status=Active" -Method Get
```

### Using Postman

1. **Method:** `GET`
2. **URL:** `http://localhost:5000/api/resources`
3. **Params Tab:**
   - `search`: `CRANE`
   - `kind`: `crane`
   - `status`: `Active`

---

## ✅ Requirement Fulfillment

| Original Requirement | Implementation | Status |
|---------------------|----------------|--------|
| Searchable by **code** | `?search=CODE` searches in code field | ✅ Complete |
| Searchable by **description** | `?search=DESC` searches in description field | ✅ Complete |
| Filterable by **kind of resource** | `?kind=crane` or `?kind=truck` | ✅ **NEW - Complete** |
| Filterable by **status** | `?status=Active/Inactive/Maintenance` | ✅ Complete |

---

## 📝 Notes

1. **Case-Insensitive:** All search and filter operations are case-insensitive.
2. **Partial Match:** The `search` parameter performs partial matching (contains).
3. **Exact Match:** The `kind` and `status` parameters perform exact matching.
4. **Combination:** All filters can be combined in a single request.
5. **Default Behavior:** If no filters are provided, returns all resources.

---

**Last Updated:** October 24, 2025  
**Feature:** Complete search and filter implementation for US 2.2.12
