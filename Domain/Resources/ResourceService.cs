using System;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Docks;          

namespace PortManagement.Domain.Resources
{
    public class ResourceService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IResourceRepository _repo;
        private readonly IQualificationRepository _qualificationRepo;
        private readonly IDockRepository _dockRepo;                     
        // removed storage area dependency for dock-only assignment

                public ResourceService(IUnitOfWork unitOfWork, 
                             IResourceRepository repo, 
                             IQualificationRepository qualificationRepo,
                             IDockRepository dockRepo)                  
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._qualificationRepo = qualificationRepo;
            this._dockRepo = dockRepo;                                 
        }

        public async Task<List<ResourceDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();
            return list.ConvertAll(ToDto);
        }

        public async Task<ResourceDto> GetByCodeAsync(string code)
        {
            var resource = await this._repo.GetByCodeAsync(code);
            return resource == null ? null : ToDto(resource);
        }

        public async Task<ResourceDto> AddAsync(CreatingResourceDto dto)
        {
            // Validate unique code
            if (await this._repo.ExistsWithCodeAsync(dto.Code))
                throw new BusinessRuleValidationException($"A resource with code '{dto.Code}' already exists.");

            // Validate qualifications exist
            await ValidateQualifications(dto.RequiredQualificationCodes);
            
            // Validate dock exists (if assigned)
            var validatedDock = await ValidateAndGetDock(dto.AssignedDockId);

            // Create Value Objects
            var description = new ResourceDescription(dto.Description);
            var resourceType = CreateResourceType(dto);
            var capacity = CreateResourceCapacity(dto);
            var setupTime = new SetupTime(dto.SetupTimeSeconds);
            

            
            capacity.ValidateForResourceType(resourceType);

            // Create resource
            var resource = new Resource(dto.Code, description, resourceType, capacity, setupTime);

            // Assign dock if provided (only for static resources)
            if (validatedDock != null)
            {
                resource.AssignToDock(validatedDock);
            }

            // Add qualifications
            Console.WriteLine($"🔧 CREATE: Qualifications to add: {dto.RequiredQualificationCodes?.Count ?? 0}");
            if (dto.RequiredQualificationCodes != null)
            {
                foreach (var qualCode in dto.RequiredQualificationCodes)
                {
                    Console.WriteLine($"   Adding: {qualCode}");
                    resource.AddQualificationRequirement(new QualificationCode(qualCode));
                }
            }

            await this._repo.AddAsync(resource);
            // Persist qualifications into storage (shadow property) before commit
            _repo.PersistQualifications(resource);
            await this._unitOfWork.CommitAsync();

            Console.WriteLine($"🔧 CREATE: After commit, qualifications count: {resource.RequiredQualifications.Count}");
            return ToDto(resource);
        }

        public async Task<ResourceDto> UpdateAsync(string code, CreatingResourceDto dto)
        {
            var resource = await this._repo.GetByCodeAsync(code);
            if (resource == null)
                return null;

            // Validate unique code (if changing)
            if (code != dto.Code && await this._repo.ExistsWithCodeAsync(dto.Code))
                throw new BusinessRuleValidationException($"A resource with code '{dto.Code}' already exists.");

            // Validate qualifications exist
            await ValidateQualifications(dto.RequiredQualificationCodes);
            
            // Validate dock exists (if assigned)
            var validatedDock = await ValidateAndGetDock(dto.AssignedDockId);

            // Create new Value Objects
            var newDescription = new ResourceDescription(dto.Description);
            var newResourceType = CreateResourceType(dto);
            var newCapacity = CreateResourceCapacity(dto);
            var newSetupTime = new SetupTime(dto.SetupTimeSeconds);
            

        
            newCapacity.ValidateForResourceType(newResourceType);

            // Update properties
            resource.UpdateDescription(newDescription);
            resource.UpdateCapacity(newCapacity);
            resource.UpdateSetupTime(newSetupTime);
            

            // Update dock assignment - remove old and assign new (if provided)
            resource.UnassignFromDock();
            if (validatedDock != null)
            {
                resource.AssignToDock(validatedDock);
            }

            // Update qualifications - remove all and add new ones
            var currentQualifications = resource.RequiredQualifications.ToList();
            Console.WriteLine($"🔧 UPDATE: Current qualifications count: {currentQualifications.Count}");
            foreach (var qualCode in currentQualifications)
            {
                Console.WriteLine($"   Removing: {qualCode.AsString()}");
                resource.RemoveQualificationRequirement(qualCode);
            }
            
            Console.WriteLine($"🔧 UPDATE: New qualifications to add: {dto.RequiredQualificationCodes?.Count ?? 0}");
            if (dto.RequiredQualificationCodes != null)
            {
                foreach (var qualCode in dto.RequiredQualificationCodes)
                {
                    Console.WriteLine($"   Adding: {qualCode}");
                    resource.AddQualificationRequirement(new QualificationCode(qualCode));
                }
            }

            // Persist qualifications into storage (shadow property) before commit
            _repo.PersistQualifications(resource);
            await this._unitOfWork.CommitAsync();
            Console.WriteLine($"🔧 UPDATE: After commit, qualifications count: {resource.RequiredQualifications.Count}");
            return ToDto(resource);
        }

        public async Task<ResourceDto> DeactivateAsync(string code)
        {
            var resource = await this._repo.GetByCodeAsync(code);
            if (resource == null)
                return null;

            resource.Deactivate();
            await this._unitOfWork.CommitAsync();
            return ToDto(resource);
        }

        public async Task<ResourceDto> ActivateAsync(string code)
        {
            var resource = await this._repo.GetByCodeAsync(code);
            if (resource == null)
                return null;

            resource.Activate();
            await this._unitOfWork.CommitAsync();
            return ToDto(resource);
        }

        public async Task<ResourceDto> SetMaintenanceAsync(string code)
        {
            var resource = await this._repo.GetByCodeAsync(code);
            if (resource == null)
                return null;

            resource.SetMaintenance();
            await this._unitOfWork.CommitAsync();
            return ToDto(resource);
        }

        public async Task<ResourceDto> DeleteAsync(ResourceCode code)
        {
            var resource = await this._repo.GetByCodeAsync(code.Value);
            if (resource == null)
                return null;

            // Check if resource is assigned to any vessel visits
            if (resource.VesselVisits != null && resource.VesselVisits.Any())
            {
                throw new BusinessRuleValidationException(
                    $"Cannot delete resource '{code.Value}' because it is assigned to {resource.VesselVisits.Count} vessel visit(s).");
            }

            this._repo.Remove(resource);
            await this._unitOfWork.CommitAsync();
            return ToDto(resource);
        }

        public async Task<List<ResourceDto>> SearchAsync(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return await GetAllAsync();

            var resources = await _repo.SearchByCodeOrDescriptionAsync(searchTerm);
            return resources.Select(ToDto).ToList();
        }

        public async Task<List<ResourceDto>> SearchWithFiltersAsync(
            string searchTerm = null, 
            string kind = null, 
            ResourceStatus? status = null)
        {
            // Start with all resources
            var resources = await _repo.GetAllAsync();

            // Filter by search term (code or description)
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                var term = searchTerm.Trim().ToUpper();
                resources = resources.Where(r => 
                    r.Code.Value.Contains(term) || 
                    r.Description.Value.ToUpper().Contains(term)
                ).ToList();
            }

            // Filter by kind (crane or truck)
            if (!string.IsNullOrWhiteSpace(kind))
            {
                var kindLower = kind.Trim().ToLower();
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
            }

            // Filter by status
            if (status.HasValue)
            {
                resources = resources.Where(r => r.Status == status.Value).ToList();
            }

            return resources.Select(ToDto).ToList();
        }

        private async Task ValidateQualifications(List<string> qualificationCodes)
        {
            if (qualificationCodes == null || !qualificationCodes.Any())
                return; // 0 qualifications is valid

            foreach (var qualCode in qualificationCodes)
            {
                if (!await _qualificationRepo.ExistsWithCodeAsync(qualCode))
                    throw new BusinessRuleValidationException($"Qualification with code '{qualCode}' does not exist.");
            }
        }



        // Validates and retrieves a single dock (0..1 relationship)
        private async Task<Dock> ValidateAndGetDock(string dockId)
        {
            // Null or empty string is valid (resource without assigned dock - mobile resources)
            if (string.IsNullOrWhiteSpace(dockId))
                return null;

            // Validate GUID format
            if (!System.Guid.TryParse(dockId, out var guidId))
                throw new BusinessRuleValidationException($"Invalid dock ID format: '{dockId}'.");
            
            // Retrieve dock from repository
            var dock = await _dockRepo.GetByIdAsync(new DockId(guidId));
            if (dock == null)
                throw new BusinessRuleValidationException($"Dock with ID '{dockId}' does not exist.");
            
            return dock;
        }

        

        private static ResourceCapacity CreateResourceCapacity(CreatingResourceDto dto)
        {
            return new ResourceCapacity(
                craneContainersPerHour: dto.CraneContainersPerHour,
                truckContainersPerTrip: dto.TruckContainersPerTrip,
                truckAverageSpeedPerHour: dto.TruckAverageSpeedPerHour
            );
        }

        private static ResourceType CreateResourceType(CreatingResourceDto dto)
        {
            if (dto.IsMovable)
            {
                if (!dto.MovableType.HasValue)
                    throw new BusinessRuleValidationException("Movable type is required for movable resources.");
                return new ResourceType(dto.MovableType.Value);
            }
            else
            {
                if (!dto.StaticType.HasValue)
                    throw new BusinessRuleValidationException("Static type is required for static resources.");
                return new ResourceType(dto.StaticType.Value);
            }
        }

        private static ResourceDto ToDto(Resource resource)
        {
            if (resource == null)
                throw new ArgumentNullException(nameof(resource));

            try
            {
                Console.WriteLine($"🔄 ToDto for resource: {resource.Code?.AsString()}");
                Console.WriteLine($"   Qualifications count: {resource.RequiredQualifications?.Count ?? 0}");
                if (resource.RequiredQualifications != null)
                {
                    foreach (var qual in resource.RequiredQualifications)
                    {
                        Console.WriteLine($"     - {qual.AsString()}");
                    }
                }
                
                // Get assigned dock display (singular - 0..1 relationship)
                var assignedDock = resource.GetAssignedDock();
                var assignedDockDisplay = assignedDock != null 
                    ? assignedDock.DockName 
                    : "No dock assigned";
                    
                return new ResourceDto
                {
                    Id = resource.Id?.AsString() ?? Guid.NewGuid().ToString(),
                    Code = resource.Code?.AsString() ?? "UNKNOWN",
                    Description = resource.Description?.Value ?? "No description",
                    TypeName = resource.Type?.GetTypeName() ?? "Unknown",
                    IsMovable = resource.Type?.IsMovable ?? false,
                    CraneContainersPerHour = resource.Capacity?.CraneContainersPerHour,
                    TruckContainersPerTrip = resource.Capacity?.TruckContainersPerTrip,
                    TruckAverageSpeedPerHour = resource.Capacity?.TruckAverageSpeedPerHour,
                    Status = resource.Status,
                    SetupTimeSeconds = resource.SetupTime?.Seconds ?? 0,
                    FormattedSetupTime = resource.SetupTime?.GetFormattedTime() ?? "0 seconds",
                    RequiredQualifications = resource.RequiredQualifications?.Select(q => q.AsString()).ToList() ?? new List<string>(),
                    AssignedDockId = assignedDock?.Id?.AsString(),
                    VesselVisitIds = resource.VesselVisits?.Select(vv => vv.Id.AsString()).ToList() ?? new List<string>(),
                    AssignedDockDisplay = assignedDockDisplay
                };
            }
            catch (Exception ex)
            {
                // Log which property is null
                System.Console.WriteLine($"ERROR in ToDto for Resource ID: {resource.Id?.AsString() ?? "null"}");
                System.Console.WriteLine($"  Code: {(resource.Code == null ? "NULL" : "OK")}");
                System.Console.WriteLine($"  Description: {(resource.Description == null ? "NULL" : "OK")}");
                System.Console.WriteLine($"  Type: {(resource.Type == null ? "NULL" : "OK")}");
                System.Console.WriteLine($"  Capacity: {(resource.Capacity == null ? "NULL" : "OK")}");
                System.Console.WriteLine($"  SetupTime: {(resource.SetupTime == null ? "NULL" : "OK")}");
                System.Console.WriteLine($"  Exception: {ex.Message}");
                throw;
            }
        }
    }
}
