using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public interface IStaffMemberRepository : IRepository<StaffMember, StaffId>
    {
        Task<StaffMember> GetByEmailAsync(string email);
    }
}
