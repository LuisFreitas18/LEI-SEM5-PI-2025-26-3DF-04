using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Docks;         
using PortManagement.Domain.StorageAreas;  

namespace PortManagement.Domain.Resources
{
    public class ResourceService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IResourceRepository _repo;
        private readonly IQualificationRepository _qualificationRepo;
        private readonly IDockRepository _dockRepo;                     
        private readonly IStorageAreaRepository _storageAreaRepo;       

        public ResourceService(IUnitOfWork unitOfWork, 
                             IResourceRepository repo, 
                             IQualificationRepository qualificationRepo,
                             IDockRepository dockRepo,                  
                             IStorageAreaRepository storageAreaRepo)    
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._qualificationRepo = qualificationRepo;
            this._dockRepo = dockRepo;                                 
            this._storageAreaRepo = storageAreaRepo;                   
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

            await ValidateAssignedAreas(dto.AssignedDockId, dto.AssignedStorageAreaId);

            // Create Value Objects
            var description = new ResourceDescription(dto.Description);
            var resourceType = CreateResourceType(dto);
            var capacity = CreateResourceCapacity(dto);
            var setupTime = new SetupTime(dto.SetupTimeSeconds);
            var assignedArea = CreateAssignedArea(dto);

            
            capacity.ValidateForResourceType(resourceType);

            // Create resource
            var resource = new Resource(dto.Code, description, resourceType, capacity, setupTime,assignedArea);

            // Add qualifications
            if (dto.RequiredQualificationCodes != null)
            {
                foreach (var qualCode in dto.RequiredQualificationCodes)
                {
                    resource.AddQualificationRequirement(new QualificationCode(qualCode));
                }
            }

            await this._repo.AddAsync(resource);
            await this._unitOfWork.CommitAsync();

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
            await ValidateAssignedAreas(dto.AssignedDockId, dto.AssignedStorageAreaId);

            // Create new Value Objects
            var newDescription = new ResourceDescription(dto.Description);
            var newResourceType = CreateResourceType(dto);
            var newCapacity = CreateResourceCapacity(dto);
            var newSetupTime = new SetupTime(dto.SetupTimeSeconds);
            var newAssignedArea = CreateAssignedArea(dto);

        
            newCapacity.ValidateForResourceType(newResourceType);

            // Update properties
            resource.UpdateDescription(newDescription);
            resource.UpdateCapacity(newCapacity);
            resource.UpdateSetupTime(newSetupTime);
            resource.UpdateAssignedArea(newAssignedArea);

            // Update qualifications - remove all and add new ones
            var currentQualifications = resource.RequiredQualifications.ToList();
            foreach (var qualCode in currentQualifications)
            {
                resource.RemoveQualificationRequirement(qualCode);
            }

            if (dto.RequiredQualificationCodes != null)
            {
                foreach (var qualCode in dto.RequiredQualificationCodes)
                {
                    resource.AddQualificationRequirement(new QualificationCode(qualCode));
                }
            }

            await this._unitOfWork.CommitAsync();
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

        public async Task<List<ResourceDto>> SearchAsync(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return await GetAllAsync();

            var resources = await _repo.SearchByCodeOrDescriptionAsync(searchTerm);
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

        private async Task ValidateAssignedAreas(string dockId, string storageAreaId)
        {
            if (!string.IsNullOrWhiteSpace(dockId))
            {
                var dockExists = await _dockRepo.ExistsWithDockNameAsync(dockId);
                if (!dockExists)
                    throw new BusinessRuleValidationException($"Dock with ID '{dockId}' does not exist.");
            }

            if (!string.IsNullOrWhiteSpace(storageAreaId))
            {
                var storageAreaExists = await _storageAreaRepo.ExistsWithAreaIdAsync(storageAreaId);
                if (!storageAreaExists)
                    throw new BusinessRuleValidationException($"Storage Area with ID '{storageAreaId}' does not exist.");
            }
            if (!string.IsNullOrWhiteSpace(dockId) && !string.IsNullOrWhiteSpace(storageAreaId))
            {
                var isDockLinkedToStorageArea = await _dockRepo.IsDockLinkedToStorageAreaAsync(dockId, storageAreaId);
                if (isDockLinkedToStorageArea)
                {
                    throw new BusinessRuleValidationException(
                        $"Resource cannot be assigned to both Dock '{dockId}' and StorageArea '{storageAreaId}' " +
                        $"because they are already associated. Assign to either the Dock or the StorageArea, not both.");
                }
            }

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
        private static AssignedArea CreateAssignedArea(CreatingResourceDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.AssignedDockId) && 
                string.IsNullOrWhiteSpace(dto.AssignedStorageAreaId))
                return null; // Nenhuma área atribuída

            return new AssignedArea(dto.AssignedDockId, dto.AssignedStorageAreaId);
        }

        private static ResourceDto ToDto(Resource resource)
        {
            return new ResourceDto
            {
                Id = resource.Id.AsString(),
                Code = resource.Code,
                Description = resource.Description.Value,
                TypeName = resource.Type.GetTypeName(),
                IsMovable = resource.Type.IsMovable,
                CraneContainersPerHour = resource.Capacity.CraneContainersPerHour,
                TruckContainersPerTrip = resource.Capacity.TruckContainersPerTrip,
                TruckAverageSpeedPerHour = resource.Capacity.TruckAverageSpeedPerHour,
                Status = resource.Status,
                AssignedDockId = resource.AssignedArea?.DockId,
                AssignedStorageAreaId = resource.AssignedArea?.StorageAreaId,
                AssignedAreaDisplay = resource.AssignedArea?.GetDisplayName(),
                SetupTimeSeconds = resource.SetupTime.Seconds,
                FormattedSetupTime = resource.SetupTime.GetFormattedTime(),
                RequiredQualifications = resource.RequiredQualifications.Select(q => q.AsString()).ToList()
            };
        }
    }
}