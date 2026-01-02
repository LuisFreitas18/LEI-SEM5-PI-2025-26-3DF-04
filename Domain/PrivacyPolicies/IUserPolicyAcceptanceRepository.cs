using PortManagement.Domain.Shared;
using PortManagement.Domain.PrivacyPolicies;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace PortManagement.Domain.PrivacyPolicies
{
    public interface IUserPolicyAcceptanceRepository : IRepository<UserPolicyAcceptance, UserPolicyAcceptanceId>
    {
        Task<UserPolicyAcceptance> GetByUserAndPolicyAsync(string userId, PrivacyPolicyId policyId);
        Task<List<UserPolicyAcceptance>> GetByUserAsync(string userId);
        Task<bool> HasUserAcceptedPolicyAsync(string userId, PrivacyPolicyId policyId);
    }
}
