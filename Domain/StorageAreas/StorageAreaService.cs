using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StorageAreas
{
    public class StorageAreaService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IStorageAreaRepository _repo;

        public StorageAreaService(IUnitOfWork unitOfWork, IStorageAreaRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<StorageAreaDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<StorageAreaDto> listDto = list.ConvertAll<StorageAreaDto>(v => new StorageAreaDto
            {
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
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<StorageAreaDto> UpdateAsync(StorageAreaDto dto)
        {
            var storageArea = await this._repo.GetByIdAsync(new StorageAreaId(dto.AreaId));

            if (storageArea == null)
                return null;

            // verify area ID uniqueness
            if (await this._repo.ExistsWithAreaIdExceptIdAsync(dto.AreaId, storageArea.Id))
                throw new BusinessRuleValidationException($"A storage area with ID '{dto.AreaId}' already exists.");

            // change all fields
            storageArea.ChangeMaxCapacityTEU(dto.MaxCapacityTEU);
            storageArea.ChangeCurrentOccupancyTEU(dto.CurrentOccupancyTEU);
            storageArea.ChangeLocation(dto.Location);
            storageArea.ChangeStorageType(dto.StorageType);
            storageArea.ChangeDocks(dto.Docks);

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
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
                return null;

            await this._unitOfWork.CommitAsync();

            return new StorageAreaDto
            {
                AreaId = storageArea.AreaId,
                MaxCapacityTEU = storageArea.MaxCapacityTEU,
                CurrentOccupancyTEU = storageArea.CurrentOccupancyTEU,
                Location = storageArea.Location,
                StorageType = storageArea.StorageType,
                Docks = storageArea.Docks
            };
        }

        public async Task<List<StorageAreaDto>> SearchAsync(string areaId, double? maxCapacityTEU, double? currentOccupancyTEU, string location, StorageTypeEnum? storageType)
        {
            var allStorageAreas = await this._repo.GetAllAsync();

            var filtered = allStorageAreas;

            if (!string.IsNullOrWhiteSpace(areaId))
                filtered = filtered.FindAll(v => v.AreaId != null && v.AreaId.Contains(areaId, System.StringComparison.OrdinalIgnoreCase));

            if (maxCapacityTEU.HasValue)
                filtered = filtered.FindAll(v => v.MaxCapacityTEU == maxCapacityTEU.Value);

            if (currentOccupancyTEU.HasValue)
                filtered = filtered.FindAll(v => v.CurrentOccupancyTEU == currentOccupancyTEU.Value);

            if (!string.IsNullOrWhiteSpace(location))
                filtered = filtered.FindAll(v => v.Location != null && v.Location.Contains(location, System.StringComparison.OrdinalIgnoreCase));    

            if (storageType.HasValue)
                filtered = filtered.FindAll(v => v.StorageType == storageType.Value);

            return filtered.ConvertAll<StorageAreaDto>(v => new StorageAreaDto
            {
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