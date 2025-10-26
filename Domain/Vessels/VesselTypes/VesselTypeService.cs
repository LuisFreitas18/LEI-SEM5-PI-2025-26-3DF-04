using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using System;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class VesselTypeService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselTypeRepository _repo;

        public VesselTypeService(IUnitOfWork unitOfWork, IVesselTypeRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<VesselTypeDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<VesselTypeDto> listDto = list.ConvertAll<VesselTypeDto>(vt => new VesselTypeDto
            {
                Id = vt.Id.AsGuid(),
                VesselTypeName = vt.VesselTypeName,
                VesselTypeDescription = vt.VesselTypeDescription,
                VesselCapacityTEU = vt.VesselCapacityTEU,
                OperationalConstraints = vt.OperationalConstraints,
                Vessels = vt.Vessels,
                Docks = vt.Docks
            });

            return listDto;
        }

        public async Task<VesselTypeDto> GetByIdAsync(VesselTypeId id)
        {
            var vt = await this._repo.GetByIdAsync(id);

            if (vt == null)
                return null;

            return new VesselTypeDto
            {
                Id = vt.Id.AsGuid(),
                VesselTypeName = vt.VesselTypeName,
                VesselTypeDescription = vt.VesselTypeDescription,
                VesselCapacityTEU = vt.VesselCapacityTEU,
                OperationalConstraints = vt.OperationalConstraints,
                Vessels = vt.Vessels,
                Docks = vt.Docks
            };
        }

        public async Task<VesselTypeDto> AddAsync(CreatingVesselTypeDto dto)
        {
            // verify name uniqueness
            if (await this._repo.ExistsWithNameAsync(dto.VesselTypeName))
                throw new BusinessRuleValidationException($"A vessel type with name '{dto.VesselTypeName}' already exists.");

            var vesselType = new VesselType(dto.VesselTypeName, dto.VesselTypeDescription, dto.VesselCapacityTEU, dto.OperationalConstraints);

            await this._repo.AddAsync(vesselType);

            await this._unitOfWork.CommitAsync();

            return new VesselTypeDto
            {
                Id = vesselType.Id.AsGuid(),
                VesselTypeName = vesselType.VesselTypeName,
                VesselTypeDescription = vesselType.VesselTypeDescription,
                VesselCapacityTEU = vesselType.VesselCapacityTEU,
                OperationalConstraints = vesselType.OperationalConstraints,
                Vessels = vesselType.Vessels,
                Docks = vesselType.Docks
            };
        }

        public async Task<VesselTypeDto> UpdateAsync(Guid id, VesselTypeDto dto)
        {
            var vesselType = await this._repo.GetByIdAsync(new VesselTypeId(id));

            if (vesselType == null)
                return null;

            // verify name uniqueness
            if (await this._repo.ExistsWithNameExceptIdAsync(dto.VesselTypeName, vesselType.Id))
                throw new BusinessRuleValidationException($"A vessel type with name '{dto.VesselTypeName}' already exists.");

            // change all fields
            vesselType.ChangeVesselTypeName(dto.VesselTypeName);
            vesselType.ChangeVesselTypeDescription(dto.VesselTypeDescription);
            vesselType.ChangeVesselCapacityTEU(dto.VesselCapacityTEU);
            vesselType.ChangeOperationalConstraints(dto.OperationalConstraints);

            await this._unitOfWork.CommitAsync();

            return new VesselTypeDto
            {
                Id = vesselType.Id.AsGuid(),
                VesselTypeName = vesselType.VesselTypeName,
                VesselTypeDescription = vesselType.VesselTypeDescription,
                VesselCapacityTEU = vesselType.VesselCapacityTEU,
                OperationalConstraints = vesselType.OperationalConstraints,
                Vessels = vesselType.Vessels,
                Docks = vesselType.Docks
            };
        }

        public async Task<VesselTypeDto> DeleteAsync(VesselTypeId id)
        {
            var vesselType = await this._repo.GetByIdAsync(id);

            if (vesselType == null) {
                throw new ArgumentException($"Vessel type with id '{id.AsGuid()}' not found.");
            }

            this._repo.Remove(vesselType);

            await this._unitOfWork.CommitAsync();

            return new VesselTypeDto
            {
                Id = vesselType.Id.AsGuid(),
                VesselTypeName = vesselType.VesselTypeName,
                VesselTypeDescription = vesselType.VesselTypeDescription,
                VesselCapacityTEU = vesselType.VesselCapacityTEU,
                OperationalConstraints = vesselType.OperationalConstraints,
                Vessels = vesselType.Vessels,
                Docks = vesselType.Docks
            };
        }

        public async Task<List<VesselTypeDto>> SearchAsync(string vesselTypeName, string vesselTypeDescription)
        {
            var allVesselTypes = await this._repo.GetAllAsync();

            var filtered = allVesselTypes;

            if (!string.IsNullOrWhiteSpace(vesselTypeName))
                filtered = filtered.FindAll(v => v.VesselTypeName != null && v.VesselTypeName.Contains(vesselTypeName, System.StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(vesselTypeDescription))
                filtered = filtered.FindAll(v => v.VesselTypeDescription != null && v.VesselTypeDescription.Contains(vesselTypeDescription, System.StringComparison.OrdinalIgnoreCase));

            return filtered.ConvertAll<VesselTypeDto>(v => new VesselTypeDto
            {
                Id = v.Id.AsGuid(),
                VesselTypeName = v.VesselTypeName,
                VesselTypeDescription = v.VesselTypeDescription,
                VesselCapacityTEU = v.VesselCapacityTEU,
                OperationalConstraints = v.OperationalConstraints,
                Vessels = v.Vessels,
                Docks = v.Docks
            });
        }
    }
}