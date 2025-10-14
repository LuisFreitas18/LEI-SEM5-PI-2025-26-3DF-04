using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Qualifications
{
    public interface IQualificationRepository : IRepository<Qualification, QualificationCode>
    {
        Task<bool> ExistsWithCodeAsync(string code);
        Task<Qualification> GetByCodeAsync(string code);
        Task<bool> ExistsWithCodeExceptIdAsync(string code, QualificationCode excludeId);
        Task<List<Qualification>> SearchByCodeOrNameAsync(string searchTerm);
        Task<List<Qualification>> GetActiveQualificationsAsync();
    }
}