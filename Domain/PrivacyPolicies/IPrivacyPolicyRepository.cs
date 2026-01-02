using PortManagement.Domain.Shared;
using PortManagement.Domain.PrivacyPolicies;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace PortManagement.Domain.PrivacyPolicies
{
    public interface IPrivacyPolicyRepository : IRepository<PrivacyPolicy, PrivacyPolicyId>
    {
        Task<PrivacyPolicy> GetActiveAsync();
        Task<List<PrivacyPolicy>> GetHistoryAsync();
        Task<PrivacyPolicy> GetByVersionAsync(string version);
        Task<PrivacyPolicy> UpdateAsync(PrivacyPolicy policy);
    }
}
