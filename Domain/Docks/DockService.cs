using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;
using System;

namespace PortManagement.Domain.Docks
{
    public class DockService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IDockRepository _repo;
        private readonly IStorageAreaRepository _storageAreaRepo;
        private readonly IVesselTypeRepository _vesselTypeRepo;

        public DockService(IUnitOfWork unitOfWork, IDockRepository repo, IStorageAreaRepository storageAreaRepo, IVesselTypeRepository vesselTypeRepo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._storageAreaRepo = storageAreaRepo;
            this._vesselTypeRepo = vesselTypeRepo;

        }

        public async Task<List<DockDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<DockDto> listDto = list.ConvertAll(dock => new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                StorageAreas = dock.StorageAreas.ConvertAll(sa => sa.Id.AsGuid()),
                VesselTypes = dock.VesselTypes.ConvertAll(vt => vt.Id.AsGuid()),
                VesselVisits = dock.VesselVisits.ConvertAll(vv => vv.Id.AsGuid())
            });

            return listDto;
        }

        public async Task<DockDto> GetByIdAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                StorageAreas = dock.StorageAreas.ConvertAll(sa => sa.Id.AsGuid()),
                VesselTypes = dock.VesselTypes.ConvertAll(vt => vt.Id.AsGuid()),
                VesselVisits = dock.VesselVisits.ConvertAll(vv => vv.Id.AsGuid())
            };
        }

        public async Task<DockDto> AddAsync(CreatingDockDto dto)
        {
            var existingDock = await this._repo.GetByDockNameAsync(dto.DockName);
            if (existingDock != null)
            {
                throw new ArgumentException($"A dock with name '{dto.DockName}' already exists.");
            }

            var storageAreasToAssign = new List<StorageArea>();

            foreach (var storageAreaId in dto.StorageAreas)
            {
                var storageArea = await this._storageAreaRepo.GetByIdAsync(new StorageAreaId(storageAreaId));
                if (storageArea == null)
                {
                    throw new BusinessRuleValidationException($"StorageArea with ID {storageAreaId} does not exist.");
                }
                storageAreasToAssign.Add(storageArea);
            }

            var vesselTypesToAssign = new List<VesselType>();

            foreach (var vesselTypeId in dto.VesselTypes)
            {
                var vesselType = await this._vesselTypeRepo.GetByIdAsync(new VesselTypeId(vesselTypeId));
                if (vesselType == null)
                {
                    throw new BusinessRuleValidationException($"VesselType with ID {vesselTypeId} does not exist.");
                }
                vesselTypesToAssign.Add(vesselType);
            }

            var exists = await _repo.ExistsWithDockNameAsync(dto.DockName);
            if (exists)
            {
                throw new BusinessRuleValidationException($"Dock with name '{dto.DockName}' already exists.");
            }
            
            var dock = new Dock(dto.DockName, dto.DockLocation, dto.Length, dto.Depth, dto.MaxDraft, storageAreasToAssign, vesselTypesToAssign,null);

            await this._repo.AddAsync(dock);

            // Update bidirectional relationship: Add this dock to assigned storage areas
            foreach (var storageArea in storageAreasToAssign)
            {
                storageArea.AssignDock(dock);
            }

            await this._unitOfWork.CommitAsync();

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                StorageAreas = dock.StorageAreas.ConvertAll(sa => sa.Id.AsGuid()),
                VesselTypes = dock.VesselTypes.ConvertAll(vt => vt.Id.AsGuid()),
                VesselVisits = dock.VesselVisits.ConvertAll(vv => vv.Id.AsGuid())
            };
        }

        public async Task<DockDto> UpdateAsync(DockDto dto)
        {
            var dock = await this._repo.GetByIdAsync(new DockId(dto.Id));

            if (dock == null)
                return null;

            dock.ChangeDockName(dto.DockName);
            dock.ChangeDockLocation(dto.DockLocation);
            dock.ChangeLength(dto.Length);
            dock.ChangeDepth(dto.Depth);
            dock.ChangeMaxDraft(dto.MaxDraft);

            if (dto.StorageAreas != null)
            {
                // Get current storage areas to manage the bidirectional relationship
                var previousStorageAreas = new List<StorageArea>(dock.StorageAreas);
                
                var newStorageAreas = new List<StorageArea>();
                foreach (var saId in dto.StorageAreas)
                {
                    var sa = await _storageAreaRepo.GetByIdAsync(new StorageAreaId(saId));
                    if (sa != null) newStorageAreas.Add(sa);
                    else throw new ArgumentException($"StorageArea with ID '{saId}' does not exist.");
                }
                
                dock.ChangeStorageAreas(newStorageAreas);
                
                // Update bidirectional relationship: Remove this dock from previous storage areas
                foreach (var previousSa in previousStorageAreas)
                {
                    if (!newStorageAreas.Contains(previousSa))
                    {
                        previousSa.RemoveDock(dock);
                    }
                }
                
                // Update bidirectional relationship: Add this dock to new storage areas
                foreach (var newSa in newStorageAreas)
                {
                    if (!previousStorageAreas.Contains(newSa))
                    {
                        newSa.AssignDock(dock);
                    }
                }
            }

            if (dto.VesselTypes != null)
            {
                var newVesselTypes = new List<VesselType>();
                foreach (var vtId in dto.VesselTypes)
                {
                    var vt = await _vesselTypeRepo.GetByIdAsync(new VesselTypeId(vtId));
                    if (vt != null) newVesselTypes.Add(vt);
                    else throw new ArgumentException($"VesselType with ID '{vtId}' does not exist.");
                }
                dock.ChangeVesselTypes(newVesselTypes);
            }


            await this._unitOfWork.CommitAsync();

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                StorageAreas = dock.StorageAreas.ConvertAll(sa => sa.Id.AsGuid()),
                VesselTypes = dock.VesselTypes.ConvertAll(vt => vt.Id.AsGuid()),
                VesselVisits = dock.VesselVisits.ConvertAll(vv => vv.Id.AsGuid())
            };
        }

        public async Task<DockDto> DeleteAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;

            // Update bidirectional relationship: Remove this dock from all associated storage areas
            var storageAreasToUpdate = new List<StorageArea>(dock.StorageAreas);
            foreach (var storageArea in storageAreasToUpdate)
            {
                storageArea.RemoveDock(dock);
            }

            _repo.Remove(dock);

            await this._unitOfWork.CommitAsync();

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                StorageAreas = dock.StorageAreas.ConvertAll(sa => sa.Id.AsGuid()),
                VesselTypes = dock.VesselTypes.ConvertAll(vt => vt.Id.AsGuid()),
                VesselVisits = dock.VesselVisits.ConvertAll(vv => vv.Id.AsGuid())
            };
        }

        public async Task<List<DockDto>> SearchAsync(string dockName, string dockLocation, string vesselTypeName)
        {
            var allDocks = await this._repo.GetAllAsync();

            var filtered = allDocks;

            if (!string.IsNullOrWhiteSpace(dockName))
                filtered = filtered.FindAll(d => d.DockName != null && d.DockName.Contains(dockName, System.StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(dockLocation))
                filtered = filtered.FindAll(d => d.DockLocation != null && d.DockLocation.Contains(dockLocation, System.StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(vesselTypeName))
                filtered = filtered.FindAll(d => d.VesselTypes != null && d.VesselTypes.Exists(vt => vt.VesselTypeName != null && vt.VesselTypeName.Contains(vesselTypeName, StringComparison.OrdinalIgnoreCase)));


            return filtered.ConvertAll<DockDto>(d => new DockDto
            {
                Id = d.Id.AsGuid(),
                DockName = d.DockName,
                DockLocation = d.DockLocation,
                Length = d.Length,
                Depth = d.Depth,
                MaxDraft = d.MaxDraft,
                StorageAreas = d.StorageAreas.ConvertAll(sa => sa.Id.AsGuid()),
                VesselTypes = d.VesselTypes.ConvertAll(vt => vt.Id.AsGuid()),
                VesselVisits = d.VesselVisits.ConvertAll(vv => vv.Id.AsGuid())
            });
        }

        public async Task<DockPortViewDto> GetDockPortViewAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;

            return new DockPortViewDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                
                StorageAreas = dock.StorageAreas?.ConvertAll(sa => new StorageAreaDto
                {
                    Id = sa.Id.AsGuid(),
                    AreaId = sa.AreaId,
                    MaxCapacityTEU = sa.MaxCapacityTEU,
                    CurrentOccupancyTEU = sa.CurrentOccupancyTEU,
                    Location = sa.Location,
                    StorageType = sa.StorageType,
                    Docks = null 
                }) ?? new List<StorageAreaDto>(),
                
                VesselTypes = dock.VesselTypes?.ConvertAll(vt => new VesselTypeDto
                {
                    Id = vt.Id.AsGuid(),
                    VesselTypeName = vt.VesselTypeName,
                    VesselTypeDescription = vt.VesselTypeDescription,
                    VesselCapacityTEU = vt.VesselCapacityTEU,
                    OperationalConstraints = vt.OperationalConstraints,
                    Vessels = null, 
                    Docks = null    
                }) ?? new List<VesselTypeDto>(),
                
                FixedResources = dock.FixedResources?.ConvertAll(r => new Resources.ResourceDto
                {
                    Id = r.Id.AsString(),
                    Code = r.Code.AsString(),
                    Description = r.Description.ToString(),
                    TypeName = r.Type?.GetTypeName() ?? "Unknown",
                    IsMovable = r.Type.IsMovable,
                    
                    CraneContainersPerHour = r.Type.IsMovable == false && r.Type.StaticType?.ToString().Contains("Crane") == true
                        ? r.Capacity.CraneContainersPerHour 
                        : null,
                    TruckContainersPerTrip = r.Type.IsMovable && r.Type.MovableType?.ToString().Contains("Truck") == true
                        ? r.Capacity.TruckContainersPerTrip 
                        : null,
                    TruckAverageSpeedPerHour = r.Type.IsMovable && r.Type.MovableType?.ToString().Contains("Truck") == true
                        ? r.Capacity.TruckAverageSpeedPerHour 
                        : null,
                    
                    Status = r.Status,
                    SetupTimeSeconds = r.SetupTime.Seconds,
                    FormattedSetupTime = r.SetupTime.GetFormattedTime(),
                    RequiredQualifications = r.RequiredQualifications.ToList().ConvertAll(q => q.AsString()),
                    AssignedDockId = r.AssignedDock?.Id.AsString(),
                    AssignedDockDisplay = r.AssignedDock?.DockName,
                    VesselVisitIds = null 
                }) ?? new List<Resources.ResourceDto>(),
                
                VesselVisits = dock.VesselVisits?.ConvertAll(vv => new Vessels.VesselVisits.VesselVisitDto
                {
                    Id = vv.Id.AsGuid(),
                    VisitId = vv.VisitId,
                    ETA = vv.ETA,
                    ETD = vv.ETD,
                    VisitStatus = vv.VisitStatus,
                    RejectionReason = vv.RejectionReason,
                    DecisionLogs = vv.DecisionLogs,
                    CargoManifestLoading = vv.CargoManifestLoading,
                    CargoManifestUnloading = vv.CargoManifestUnloading,
                    Vessel = vv.Vessel,
                    Dock = null, 
                    StaffMembers = vv.StaffMembers, 
                    Resources = vv.Resources, 
                    ShippingAgentRepresentative = vv.ShippingAgentRepresentative,
                    CreatedAt = vv.CreatedAt,
                    IsDeleted = vv.IsDeleted,
                    DeletedAt = vv.DeletedAt
                }) ?? new List<Vessels.VesselVisits.VesselVisitDto>()
            };
        }

        public async Task<List<DockPortViewDto>> GetAllDocksPortViewAsync()
        {
            var docks = await this._repo.GetAllAsync();

            return docks.ConvertAll(dock => new DockPortViewDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft,
                
                StorageAreas = dock.StorageAreas?.ConvertAll(sa => new StorageAreas.StorageAreaDto
                {
                    Id = sa.Id.AsGuid(),
                    AreaId = sa.AreaId,
                    MaxCapacityTEU = sa.MaxCapacityTEU,
                    CurrentOccupancyTEU = sa.CurrentOccupancyTEU,
                    Location = sa.Location,
                    StorageType = sa.StorageType,
                    Docks = null
                }) ?? new List<StorageAreaDto>(),
                
                VesselTypes = dock.VesselTypes?.ConvertAll(vt => new VesselTypeDto
                {
                    Id = vt.Id.AsGuid(),
                    VesselTypeName = vt.VesselTypeName,
                    VesselTypeDescription = vt.VesselTypeDescription,
                    VesselCapacityTEU = vt.VesselCapacityTEU,
                    OperationalConstraints = vt.OperationalConstraints,
                    Vessels = null,
                    Docks = null
                }) ?? new List<VesselTypeDto>(),
                
                FixedResources = dock.FixedResources?.ConvertAll(r => new Resources.ResourceDto
                {
                    Id = r.Id.AsString(),
                    Code = r.Code.AsString(),
                    Description = r.Description.ToString(),
                    TypeName = r.Type?.GetTypeName() ?? "Unknown",
                    IsMovable = r.Type.IsMovable,
                    CraneContainersPerHour = r.Type.IsMovable == false && r.Type.StaticType?.ToString().Contains("Crane") == true
                        ? r.Capacity.CraneContainersPerHour 
                        : null,
                    TruckContainersPerTrip = r.Type.IsMovable && r.Type.MovableType?.ToString().Contains("Truck") == true
                        ? r.Capacity.TruckContainersPerTrip 
                        : null,
                    TruckAverageSpeedPerHour = r.Type.IsMovable && r.Type.MovableType?.ToString().Contains("Truck") == true
                        ? r.Capacity.TruckAverageSpeedPerHour 
                        : null,
                    Status = r.Status,
                    SetupTimeSeconds = r.SetupTime.Seconds,
                    FormattedSetupTime = r.SetupTime.GetFormattedTime(),
                    RequiredQualifications = r.RequiredQualifications.ToList().ConvertAll(q => q.AsString()),
                    AssignedDockId = r.AssignedDock?.Id.AsString(),
                    AssignedDockDisplay = r.AssignedDock?.DockName,
                    VesselVisitIds = null
                }) ?? new List<Resources.ResourceDto>(),
                
                VesselVisits = dock.VesselVisits?.ConvertAll(vv => new Vessels.VesselVisits.VesselVisitDto
                {
                    Id = vv.Id.AsGuid(),
                    VisitId = vv.VisitId,
                    ETA = vv.ETA,
                    ETD = vv.ETD,
                    VisitStatus = vv.VisitStatus,
                    RejectionReason = vv.RejectionReason,
                    DecisionLogs = vv.DecisionLogs,
                    CargoManifestLoading = vv.CargoManifestLoading,
                    CargoManifestUnloading = vv.CargoManifestUnloading,
                    Vessel = vv.Vessel,
                    Dock = null,
                    StaffMembers = vv.StaffMembers,
                    Resources = vv.Resources,
                    ShippingAgentRepresentative = vv.ShippingAgentRepresentative,
                    CreatedAt = vv.CreatedAt,
                    IsDeleted = vv.IsDeleted,
                    DeletedAt = vv.DeletedAt
                }) ?? new List<Vessels.VesselVisits.VesselVisitDto>()
            });
        }
    }
}