using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Qualifications
{
    public class QualificationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IQualificationRepository _repo;

        public QualificationService(IUnitOfWork unitOfWork, IQualificationRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<CreatingQualificationDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();
            return list.ConvertAll(ToDto);
        }

        public async Task<CreatingQualificationDto> GetByCodeAsync(string code)
        {
            var qualification = await this._repo.GetByCodeAsync(code);
            return qualification == null ? null : ToDto(qualification);
        }

        public async Task<CreatingQualificationDto> AddAsync(CreatingQualificationDto dto)
        {
            if (await this._repo.ExistsWithCodeAsync(dto.Code))
                throw new BusinessRuleValidationException($"A qualification with code '{dto.Code}' already exists.");

            var qualificationName = new QualificationName(dto.Name);
            var qualification = new Qualification(dto.Code, qualificationName);

            await this._repo.AddAsync(qualification);
            await this._unitOfWork.CommitAsync();

            return ToDto(qualification);
        }

        public async Task<CreatingQualificationDto> UpdateAsync(string code, CreatingQualificationDto dto)
        {
            var qualification = await this._repo.GetByCodeAsync(code);
            if (qualification == null)
                return null;

            if (code != dto.Code && await this._repo.ExistsWithCodeAsync(dto.Code))
                throw new BusinessRuleValidationException($"A qualification with code '{dto.Code}' already exists.");

            qualification.UpdateCode(dto.Code);
            qualification.UpdateName(new QualificationName(dto.Name));

            await this._unitOfWork.CommitAsync();
            return ToDto(qualification);
        }

        public async Task<List<CreatingQualificationDto>> SearchAsync(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return await GetAllAsync();

            var qualifications = await _repo.SearchByCodeOrNameAsync(searchTerm);
            return qualifications.Select(ToDto).ToList();
        }

        public async Task<bool> DeleteAsync(string code)
        {
            var qualification = await this._repo.GetByCodeAsync(code);
            if (qualification == null)
                return false;

            this._repo.Remove(qualification);
            await this._unitOfWork.CommitAsync();
            return true;
        }

        private static CreatingQualificationDto ToDto(Qualification qualification)
        {
            return new CreatingQualificationDto(qualification.Code, qualification.Name.Value);
        }
    }
}