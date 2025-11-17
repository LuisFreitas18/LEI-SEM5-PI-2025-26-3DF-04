using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Docks;
using System;
using Microsoft.Identity.Client.Extensions.Msal;

namespace PortManagement.Domain.StorageAreas
{
    public class StorageAreaService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IStorageAreaRepository _repo;

        private readonly IDockRepository _dockRepo;

        public StorageAreaService(IUnitOfWork unitOfWork, IStorageAreaRepository repo, IDockRepository dockRepo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._dockRepo = dockRepo;
        }

        public async Task<List<StorageAreaDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<StorageAreaDto> listDto = list.ConvertAll<StorageAreaDto>(v => new StorageAreaDto
            {
                Id = v.Id.AsGuid(),
                AreaId = v.AreaId,
                MaxCapacityTEU = v.MaxCapacityTEU,
                CurrentOccupancyTEU = v.CurrentOccupancyTEU,
                Location = v.Location,
                StorageType = v.StorageType,
                Docks = v.Docks
            });

            return listDto;
        }

        public async Task<StorageAreaDto> GetByIdAsync(StorageAreaId id)
        {
            var v = await this._repo.GetByIdAsync(id);

            if (v == null)
                return null;

            return new StorageAreaDto
            {
                Id = v.Id.AsGuid(),
                AreaId = v.AreaId,
                MaxCapacityTEU = v.MaxCapacityTEU,
                CurrentOccupancyTEU = v.CurrentOccupancyTEU,
                Location = v.Location,
                StorageType = v.StorageType,
                Docks = v.Docks
            };
        }

        public async Task<StorageAreaDto> AddAsync(CreatingStorageAreaDto dto)
        {
            // verify area ID uniqueness
            if (await this._repo.ExistsWithAreaIdAsync(dto.AreaId))
                throw new BusinessRuleValidationException($"A storage area with ID '{dto.AreaId}' already exists.");

            var storageArea = new StorageArea(dto.AreaId, dto.MaxCapacityTEU, dto.CurrentOccupancyTEU, dto.Location, dto.StorageType, null);

            await this._repo.AddAsync(storageArea);

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
                Id = storageArea.Id.AsGuid(),
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<StorageAreaDto> AddWithAllDocksAsync(CreatingStorageAreaDto dto)
        {
            // verify area ID uniqueness
            if (await this._repo.ExistsWithAreaIdAsync(dto.AreaId))
                throw new BusinessRuleValidationException($"A storage area with ID '{dto.AreaId}' already exists.");

            // fetch all docks to assign to the new storage area
            var allDocks = await this._dockRepo.GetAllAsync();

            var storageArea = new StorageArea(dto.AreaId, dto.MaxCapacityTEU, dto.CurrentOccupancyTEU, dto.Location, dto.StorageType, allDocks);

            await this._repo.AddAsync(storageArea);

            // Update bidirectional relationship: Add this storage area to all docks
            foreach (var dock in allDocks)
            {
                dock.AddStorageArea(storageArea);
            }

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
                Id = storageArea.Id.AsGuid(),
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<StorageAreaDto> AddWithDocksAsync(CreatingStorageAreaWithDocksDto dto)
        {
            // verify area ID uniqueness
            if (await this._repo.ExistsWithAreaIdAsync(dto.AreaId))
                throw new BusinessRuleValidationException($"A storage area with ID '{dto.AreaId}' already exists.");

            // fetch specified docks to assign to the new storage area
            var docksToAssign = new List<Dock>();
            foreach (var dockId in dto.DockIds)
            {
                var dock = await this._dockRepo.GetByIdAsync(new DockId(dockId));
                if (dock != null)
                {
                    docksToAssign.Add(dock);
                }
                else
                {
                    throw new ArgumentException($"Dock with ID '{dockId}' does not exist.");
                }
            }

            var storageArea = new StorageArea(dto.AreaId, dto.MaxCapacityTEU, dto.CurrentOccupancyTEU, dto.Location, dto.StorageType, docksToAssign);

            await this._repo.AddAsync(storageArea);

            // Update bidirectional relationship: Add this storage area to assigned docks
            foreach (var dock in docksToAssign)
            {
                dock.AddStorageArea(storageArea);
            }

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
                Id = storageArea.Id.AsGuid(),
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<StorageAreaDto> UpdateAsync(Guid id, CreatingStorageAreaWithDocksDto dto)
        {
            var storageArea = await this._repo.GetByIdAsync(new StorageAreaId(id));

            if (storageArea == null)
                return null;

            // verify area ID uniqueness
            if (await this._repo.ExistsWithAreaIdExceptIdAsync(dto.AreaId, storageArea.Id))
                throw new BusinessRuleValidationException($"A storage area with ID '{dto.AreaId}' already exists.");

            // change all fields
            storageArea.ChangeAreaId(dto.AreaId);
            storageArea.ChangeMaxCapacityTEU(dto.MaxCapacityTEU);
            storageArea.ChangeCurrentOccupancyTEU(dto.CurrentOccupancyTEU);
            storageArea.ChangeLocation(dto.Location);
            storageArea.ChangeStorageType(dto.StorageType);

            // fetch specified docks to assign to the storage area
            var docksToAssign = new List<Dock>();
            foreach (var dockId in dto.DockIds)
            {
                var dock = await this._dockRepo.GetByIdAsync(new DockId(dockId));
                if (dock != null)
                {
                    docksToAssign.Add(dock);
                }
                else
                {
                    throw new ArgumentException($"Dock with ID '{dockId}' does not exist.");
                }
            }

            // Get current docks to manage the bidirectional relationship
            var previousDocks = new List<Dock>(storageArea.Docks);
            
            // Update the storage area's docks
            storageArea.ChangeDocks(docksToAssign);

            // Update bidirectional relationship: Remove this storage area from previous docks
            foreach (var previousDock in previousDocks)
            {
                if (!docksToAssign.Contains(previousDock))
                {
                    previousDock.RemoveStorageArea(storageArea);
                }
            }

            // Update bidirectional relationship: Add this storage area to new docks
            foreach (var newDock in docksToAssign)
            {
                if (!previousDocks.Contains(newDock))
                {
                    newDock.AddStorageArea(storageArea);
                }
            }

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
                Id = storageArea.Id.AsGuid(),
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<StorageAreaDto> DeleteAsync(StorageAreaId id)
        {
            var storageArea = await this._repo.GetByIdAsync(id);

            if (storageArea == null)
                throw new ArgumentException($"Storage area with id '{id.AsGuid()}' not found.");

            // Update bidirectional relationship: Remove this storage area from all associated docks
            var docksToUpdate = new List<Dock>(storageArea.Docks);
            foreach (var dock in docksToUpdate)
            {
                dock.RemoveStorageArea(storageArea);
            }

            this._repo.Remove(storageArea);

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
                Id = storageArea.Id.AsGuid(),
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<List<StorageAreaDto>> SearchAsync(string areaId)
        {
            var allStorageAreas = await this._repo.GetAllAsync();

            var filtered = allStorageAreas;

            if (!string.IsNullOrWhiteSpace(areaId))
                filtered = filtered.FindAll(v => v.AreaId != null && v.AreaId.Contains(areaId, System.StringComparison.OrdinalIgnoreCase));

            return filtered.ConvertAll<StorageAreaDto>(v => new StorageAreaDto
            {
                Id = v.Id.AsGuid(),
                AreaId = v.AreaId,
                MaxCapacityTEU = v.MaxCapacityTEU,
                CurrentOccupancyTEU = v.CurrentOccupancyTEU,
                Location = v.Location,
                StorageType = v.StorageType,
                Docks = v.Docks
            });
        }
    }
}