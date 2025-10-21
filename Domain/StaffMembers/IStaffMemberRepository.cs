using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public interface IStaffMemberRepository : IRepository<StaffMember, StaffId>
    {
        Task<StaffMember> GetByEmailAsync(string email);
        Task<bool> ExistsWithEmailAsync(string email);
        Task<bool> ExistsWithEmailExceptIdAsync(string email, StaffId excludeId);
        Task<System.Collections.Generic.List<StaffMember>> SearchByShortNameAsync(string searchTerm);
        Task<System.Collections.Generic.List<StaffMember>> SearchAsync(string id, string name, string status, string qualificationCode);
        Task<System.Collections.Generic.List<StaffMember>> SearchByMultipleQualificationsAsync(string id, string name, string status, System.Collections.Generic.List<string> qualificationCodes, bool matchAll);
    }
}
