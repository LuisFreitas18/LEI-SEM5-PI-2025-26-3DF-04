using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Users
{
    public interface IUserRepository : IRepository<User, UserId>
    {
        Task<User> GetByExternalUserIdAsync(string externalUserId);
        Task<User> GetByEmailAsync(string email);
        Task<bool> ExistsWithEmailAsync(string email);
        Task<User> GetByActivationTokenAsync(string token);
    }
}
