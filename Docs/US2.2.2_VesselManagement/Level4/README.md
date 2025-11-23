# Level 4 - Code Level

## US 2.2.2 - Vessel Management

This level provides detailed code-level documentation, including complete class structures, method signatures, and implementation-specific sequence diagrams.

---

## 📋 Contents

### Logical View
- **`LogicalView/US2.2.2-Components.puml`** - Detailed Component Diagram
  - Complete class structure
  - All methods and properties
  - Access modifiers
  - Relationships and dependencies

### Process View (Detailed Sequences)
- **`ProcessView/US2.2.2-CreateVessel.puml`** - Create Vessel Flow
  - POST /api/vessels endpoint
  - IMO uniqueness validation
  - VesselType reference validation
  - VesselPersonnel creation and validation
  - Transaction commit flow
  
- **`ProcessView/US2.2.2-UpdateVessel.puml`** - Update Vessel Flow
  - PUT /api/vessels/{id} endpoint
  - Retrieve existing vessel
  - IMO uniqueness check (except current)
  - Change methods execution
  - Personnel revalidation
  
- **`ProcessView/US2.2.2-GetSearchVessels.puml`** - Search Vessels Flow
  - GET /api/vessels endpoint
  - Query parameter parsing
  - Repository filtering
  - Result mapping

### Implementation View
- **`ImplementationView/US2.2.2-ClassStructure.puml`** - Complete Class Diagram
  - All classes organized by namespace
  - Method signatures
  - Property types
  - Inheritance hierarchy
  - Associations and composition

### Code View
- **`CodeView/VesselAggregate.puml`** - Vessel Aggregate Detail
  - Vessel class complete structure
  - VesselId value object
  - VesselPersonnel value object
  - All validation methods
  - All change methods
  - Relationships to VesselType and VesselVisit

### Physical View
- **`PhysicalView/US2.2.2-PhysicalView.puml`** - Deployment Details
  - Server specifications
  - Network configuration
  - Database schema details
  - Component deployment mapping

---

## 🎯 Purpose

This level is designed for **developers** and **maintainers** who need:
- Complete implementation reference
- Method-level documentation
- Code structure understanding
- Debugging and troubleshooting guidance

---

## 🏗️ Class Structure

### Domain Layer

#### Vessel.cs (Aggregate Root)
```csharp
public class Vessel : Entity<VesselId>, IAggregateRoot
{
    // Properties
    public string VesselName { get; private set; }
    public string IMONumber { get; private set; }
    public string Owner { get; private set; }
    public VesselPersonnel Captain { get; private set; }
    public List<VesselPersonnel> Crew { get; private set; }
    public List<VesselPersonnel> SafetyCrew { get; private set; }
    public VesselType VesselType { get; private set; }
    public VesselTypeId VesselTypeId { get; private set; }
    public List<VesselVisit> VesselVisits { get; private set; }

    // Constructors
    public Vessel(string vesselName, string imoNumber, string owner, 
                  VesselPersonnel captain, List<VesselPersonnel> crew, 
                  List<VesselPersonnel> safetyCrew, VesselTypeId vesselTypeId)

    // Change Methods
    public void ChangeVesselName(string vesselName)
    public void ChangeIMONumber(string imoNumber)
    public void ChangeOwner(string owner)
    public void ChangeCaptain(VesselPersonnel captain)
    public void ChangeCrew(List<VesselPersonnel> crew)
    public void ChangeSafetyCrew(List<VesselPersonnel> safetyCrew)
    public void ChangeVesselType(VesselTypeId vesselTypeId)

    // Validation Methods
    private void ValidateVesselName(string vesselName)
    private void ValidateIMONumber(string imoNumber)
    private void ValidateOwner(string owner)
    private void ValidateCaptain(VesselPersonnel captain)
    private void ValidateCrew(List<VesselPersonnel> crew)
    private void ValidateVesselTypeId(VesselTypeId vesselTypeId)
}
```

#### VesselPersonnel.cs (Value Object)
```csharp
public class VesselPersonnel
{
    public string Name { get; private set; }
    public string Email { get; private set; }
    public string Phone { get; private set; }

    public VesselPersonnel(string name, string email, string phone)
    
    public void Validate()
    private void ValidateName(string name)
    private void ValidateEmail(string email)
    private void ValidatePhone(string phone)
}
```

#### IVesselRepository.cs (Repository Interface)
```csharp
public interface IVesselRepository : IRepository<Vessel, VesselId>
{
    Task<bool> ExistsWithIMONumberAsync(string imoNumber);
    Task<bool> ExistsWithIMONumberExceptIdAsync(string imoNumber, VesselId vesselId);
    Task<List<Vessel>> SearchAsync(string imoNumber, string name, string owner);
}
```

---

### Application Layer

#### VesselService.cs
```csharp
public class VesselService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IVesselRepository _repo;

    public VesselService(IUnitOfWork unitOfWork, IVesselRepository repo)

    // Use Cases
    public async Task<List<VesselDto>> GetAllAsync()
    public async Task<VesselDto> GetByIdAsync(VesselId id)
    public async Task<VesselDto> AddAsync(CreatingVesselDto dto)
    public async Task<VesselDto> UpdateAsync(Guid id, CreatingVesselDto dto)
    public async Task<VesselDto> DeleteAsync(VesselId id)
    public async Task<List<VesselDto>> SearchAsync(string imoNumber, string name, string owner)
}
```

---

### Interface Adapters Layer

#### VesselsController.cs
```csharp
[Route("api/[controller]")]
[ApiController]
public class VesselsController : ControllerBase
{
    private readonly VesselService _service;

    public VesselsController(VesselService service)

    [HttpGet]
    [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator")]
    public async Task<ActionResult<IEnumerable<VesselDto>>> GetAll(
        [FromQuery] string imoNumber = null,
        [FromQuery] string name = null,
        [FromQuery] string owner = null)

    [HttpGet("{id}")]
    [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator")]
    public async Task<ActionResult<VesselDto>> GetGetById(Guid id)

    [HttpPost]
    [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
    public async Task<ActionResult<VesselDto>> Create(CreatingVesselDto dto)

    [HttpPut("{id}")]
    [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
    public async Task<ActionResult<VesselDto>> Update(Guid id, CreatingVesselDto dto)

    [HttpDelete("{id}")]
    [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
    public async Task<ActionResult<VesselDto>> Delete(Guid id)
}
```

#### DTOs
```csharp
// VesselDto.cs
public class VesselDto
{
    public Guid Id { get; set; }
    public string VesselName { get; set; }
    public string IMONumber { get; set; }
    public string Owner { get; set; }
    public VesselPersonnel Captain { get; set; }
    public List<VesselPersonnel> Crew { get; set; }
    public List<VesselPersonnel> SafetyCrew { get; set; }
    public VesselType VesselType { get; set; }
    public List<VesselVisit> VesselVisits { get; set; }
}

// CreatingVesselDto.cs
public class CreatingVesselDto
{
    public string VesselName { get; set; }
    public string IMONumber { get; set; }
    public string Owner { get; set; }
    public VesselPersonnel Captain { get; set; }
    public List<VesselPersonnel> Crew { get; set; }
    public List<VesselPersonnel> SafetyCrew { get; set; }
    public Guid VesselTypeId { get; set; }
}
```

---

### Infrastructure Layer

#### VesselRepository.cs
```csharp
public class VesselRepository : BaseRepository<Vessel, VesselId>, IVesselRepository
{
    public VesselRepository(PortManagementDbContext context) : base(context.Vessels)

    public async Task<bool> ExistsWithIMONumberAsync(string imoNumber)
    
    public async Task<bool> ExistsWithIMONumberExceptIdAsync(string imoNumber, VesselId vesselId)
    
    public async Task<List<Vessel>> SearchAsync(string imoNumber, string name, string owner)
}
```

#### VesselEntityTypeConfiguration.cs
```csharp
public class VesselEntityTypeConfiguration : IEntityTypeConfiguration<Vessel>
{
    public void Configure(EntityTypeBuilder<Vessel> builder)
    {
        // Table mapping
        builder.ToTable("Vessels");
        
        // Primary key
        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id)
            .HasConversion(id => id.AsGuid(), guid => new VesselId(guid));
        
        // Properties
        builder.Property(v => v.VesselName).IsRequired();
        builder.Property(v => v.IMONumber).IsRequired().HasMaxLength(7);
        builder.Property(v => v.Owner).IsRequired();
        
        // Captain (owned entity)
        builder.OwnsOne(v => v.Captain, captain => {
            captain.Property(c => c.Name).IsRequired();
            captain.Property(c => c.Email).IsRequired();
            captain.Property(c => c.Phone).IsRequired();
        });
        
        // Crew and SafetyCrew (JSON serialization)
        builder.Property(v => v.Crew)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                v => JsonSerializer.Deserialize<List<VesselPersonnel>>(v, (JsonSerializerOptions)null))
            .IsRequired();
            
        builder.Property(v => v.SafetyCrew)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                v => JsonSerializer.Deserialize<List<VesselPersonnel>>(v, (JsonSerializerOptions)null));
        
        // Foreign key to VesselType
        builder.HasOne(v => v.VesselType)
            .WithMany(vt => vt.Vessels)
            .HasForeignKey(v => v.VesselTypeId)
            .IsRequired();
        
        // One-to-many with VesselVisits
        builder.HasMany(v => v.VesselVisits)
            .WithOne(vv => vv.Vessel)
            .HasForeignKey(vv => vv.VesselId);
        
        // Unique constraint on IMO Number
        builder.HasIndex(v => v.IMONumber).IsUnique();
    }
}
```

---

## 🔄 Detailed Flows

### Create Vessel (POST /api/vessels)

1. **Controller receives request**
   - Validates Authorization header
   - Checks user role
   - Deserializes CreatingVesselDto

2. **Service validates business rules**
   - Calls `ExistsWithIMONumberAsync()` to check uniqueness
   - Throws `BusinessRuleValidationException` if duplicate

3. **Domain creates aggregate**
   - Validates all properties
   - Validates VesselPersonnel (Captain, Crew, SafetyCrew)
   - Creates new Vessel instance

4. **Repository persists**
   - Adds to DbSet
   - UnitOfWork commits transaction

5. **Controller returns response**
   - 201 Created with VesselDto
   - Location header with new resource URI

---

### Update Vessel (PUT /api/vessels/{id})

1. **Controller receives request**
   - Validates Authorization
   - Extracts ID from route
   - Deserializes CreatingVesselDto

2. **Service retrieves existing vessel**
   - Calls `GetByIdAsync()`
   - Returns 404 if not found

3. **Service validates uniqueness**
   - Calls `ExistsWithIMONumberExceptIdAsync()`
   - Allows same IMO for current vessel

4. **Domain applies changes**
   - Calls `ChangeVesselName()`
   - Calls `ChangeIMONumber()`
   - Calls `ChangeOwner()`
   - Calls `ChangeCaptain()`
   - Calls `ChangeCrew()`
   - Calls `ChangeSafetyCrew()`
   - Each method validates input

5. **Repository persists**
   - EF tracks changes
   - UnitOfWork commits

6. **Controller returns response**
   - 200 OK with updated VesselDto

---

### Search Vessels (GET /api/vessels?name=...&owner=...)

1. **Controller receives request**
   - Validates Authorization
   - Extracts query parameters

2. **Service calls repository**
   - `SearchAsync(imoNumber, name, owner)`
   - Repository applies filters

3. **Repository queries database**
   - Builds LINQ query dynamically
   - Applies Contains() for partial matches
   - Case-insensitive comparison

4. **Service maps to DTOs**
   - Converts each Vessel to VesselDto

5. **Controller returns response**
   - 200 OK with List<VesselDto>

---

## 🗄️ Database Details

### Table: Vessels

| Column | Type | Constraints |
|--------|------|-------------|
| Id | uniqueidentifier | PRIMARY KEY |
| VesselName | nvarchar(MAX) | NOT NULL |
| IMONumber | nvarchar(7) | UNIQUE, NOT NULL |
| Owner | nvarchar(MAX) | NOT NULL |
| Captain_Name | nvarchar(MAX) | NOT NULL |
| Captain_Email | nvarchar(MAX) | NOT NULL |
| Captain_Phone | nvarchar(MAX) | NOT NULL |
| Crew | nvarchar(MAX) | NOT NULL (JSON) |
| SafetyCrew | nvarchar(MAX) | NULLABLE (JSON) |
| VesselTypeId | uniqueidentifier | FOREIGN KEY, NOT NULL |

### Indexes
- **PK_Vessels:** Clustered index on Id
- **IX_Vessels_IMONumber:** Unique non-clustered index
- **IX_Vessels_VesselTypeId:** Non-clustered index (FK)

---

## 🧪 Testing Examples

### Unit Test: Vessel Creation
```csharp
[Fact]
public void Vessel_WithValidData_ShouldCreate()
{
    // Arrange
    var captain = new VesselPersonnel("John", "john@ship.com", "+351912345678");
    var crew = new List<VesselPersonnel> { 
        new VesselPersonnel("Jane", "jane@ship.com", "+351912345679") 
    };
    var vesselTypeId = new VesselTypeId(Guid.NewGuid());
    
    // Act
    var vessel = new Vessel("MSC Oscar", "9801882", "MSC", captain, crew, null, vesselTypeId);
    
    // Assert
    Assert.Equal("MSC Oscar", vessel.VesselName);
    Assert.Equal("9801882", vessel.IMONumber);
}
```

### Integration Test: Repository Search
```csharp
[Fact]
public async Task SearchAsync_WithNameFilter_ShouldReturnMatchingVessels()
{
    // Arrange
    await SeedTestData();
    
    // Act
    var results = await _repository.SearchAsync(null, "MSC", null);
    
    // Assert
    Assert.All(results, v => Assert.Contains("MSC", v.VesselName));
}
```

---

## 🛠️ Development Guidelines

### Adding New Properties
1. Add property to Vessel entity
2. Add validation method
3. Add Change method
4. Update EF configuration
5. Create migration
6. Update DTOs
7. Update service mapping
8. Write tests

### Modifying Validation Rules
1. Update validation method in Vessel
2. Update unit tests
3. Document in README
4. Update API documentation

---

**Navigation:**
- **Up:** [Main Documentation](../README.md)
- **Previous:** [Level 3 - Component Level](../Level3/README.md)
