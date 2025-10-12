using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselRecords
{
    public class VesselService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselRepository _repo;

        public VesselService(IUnitOfWork unitOfWork, IVesselRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<VesselDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<VesselDto> listDto = list.ConvertAll<VesselDto>(v => new VesselDto
            {
                Id = v.Id.AsGuid(),
                VesselName = v.VesselName,
                IMONumber = v.IMONumber,
                Owner = v.Owner,
                Captain = v.Captain,
                Crew = v.Crew,
                SafetyCrew = v.SafetyCrew,
                VesselTypeId = v.VesselTypeId,
                VesselTypeName = v.VesselType?.VesselTypeName // Optional, for convenience
            });

            return listDto;
        }

        public async Task<VesselDto> GetByIdAsync(VesselId id)
        {
            var v = await this._repo.GetByIdAsync(id);

            if (v == null)
                return null;

            return new VesselDto
            {
                Id = v.Id.AsGuid(),
                VesselName = v.VesselName,
                IMONumber = v.IMONumber,
                Owner = v.Owner,
                Captain = v.Captain,
                Crew = v.Crew,
                SafetyCrew = v.SafetyCrew,
                VesselTypeId = v.VesselTypeId,
                VesselTypeName = v.VesselType?.VesselTypeName // Optional, for convenience
            };
        }

        public async Task<VesselDto> AddAsync(CreatingVesselDto dto)
        {
            // verify IMO number uniqueness
            if (await this._repo.ExistsWithIMONumberAsync(dto.IMONumber))
                throw new BusinessRuleValidationException($"A vessel with IMO number '{dto.IMONumber}' already exists.");

            var vessel = new Vessel(dto.VesselName, dto.IMONumber, dto.Owner, dto.Captain, dto.Crew, dto.SafetyCrew, dto.VesselTypeId);

            await this._repo.AddAsync(vessel);

            await this._unitOfWork.CommitAsync();

            return new VesselDto
            {
                Id = vessel.Id.AsGuid(),
                VesselName = vessel.VesselName,
                IMONumber = vessel.IMONumber,
                Owner = vessel.Owner,
                Captain = vessel.Captain,
                Crew = vessel.Crew,
                SafetyCrew = vessel.SafetyCrew,
                VesselTypeId = vessel.VesselTypeId,
                VesselTypeName = vessel.VesselType?.VesselTypeName // Optional, for convenience
            };
        }

        public async Task<VesselDto> UpdateAsync(VesselDto dto)
        {
            var vessel = await this._repo.GetByIdAsync(new VesselId(dto.Id));

            if (vessel == null)
                return null;

            // verify IMO number uniqueness
            if (await this._repo.ExistsWithIMONumberExceptIdAsync(dto.IMONumber, vessel.Id))
                throw new BusinessRuleValidationException($"A vessel with IMO number '{dto.IMONumber}' already exists.");

            // change all fields
            vessel.ChangeVesselName(dto.VesselName);
            vessel.ChangeIMONumber(dto.IMONumber);
            vessel.ChangeOwner(dto.Owner);
            vessel.ChangeCaptain(dto.Captain);
            vessel.ChangeCrew(dto.Crew);
            vessel.ChangeSafetyCrew(dto.SafetyCrew);
            vessel.ChangeVesselType(dto.VesselTypeId);

            await this._unitOfWork.CommitAsync();

            return new VesselDto
            {
                Id = vessel.Id.AsGuid(),
                VesselName = vessel.VesselName,
                IMONumber = vessel.IMONumber,
                Owner = vessel.Owner,
                Captain = vessel.Captain,
                Crew = vessel.Crew,
                SafetyCrew = vessel.SafetyCrew,
                VesselTypeId = vessel.VesselTypeId,
                VesselTypeName = vessel.VesselType?.VesselTypeName // Optional, for convenience
            };
        }

        public async Task<VesselDto> DeleteAsync(VesselId id)
        {
            var vessel = await this._repo.GetByIdAsync(id);

            if (vessel == null)
                return null;

            await this._unitOfWork.CommitAsync();

            return new VesselDto
            {
                Id = vessel.Id.AsGuid(),
                VesselName = vessel.VesselName,
                IMONumber = vessel.IMONumber,
                Owner = vessel.Owner,
                Captain = vessel.Captain,
                Crew = vessel.Crew,
                SafetyCrew = vessel.SafetyCrew,
                VesselTypeId = vessel.VesselTypeId,
                VesselTypeName = vessel.VesselType?.VesselTypeName // Optional, for convenience
            };
        }

        public async Task<List<VesselDto>> SearchAsync(string imoNumber, string vesselName, string owner)
        {
            var allVessels = await this._repo.GetAllAsync();

            var filtered = allVessels;

            if (!string.IsNullOrWhiteSpace(vesselName))
                filtered = filtered.FindAll(v => v.VesselName != null && v.VesselName.Contains(vesselName, System.StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(imoNumber))
                filtered = filtered.FindAll(v => v.IMONumber != null && v.IMONumber.Contains(imoNumber, System.StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(owner))
                filtered = filtered.FindAll(v => v.Owner != null && v.Owner.Contains(owner, System.StringComparison.OrdinalIgnoreCase));

            return filtered.ConvertAll<VesselDto>(v => new VesselDto
            {
                Id = v.Id.AsGuid(),
                VesselName = v.VesselName,
                IMONumber = v.IMONumber,
                Owner = v.Owner,
                Captain = v.Captain,
                Crew = v.Crew,
                SafetyCrew = v.SafetyCrew,
                VesselTypeId = v.VesselTypeId,
                VesselTypeName = v.VesselType?.VesselTypeName // Optional, for convenience
            });
        }
    }
}