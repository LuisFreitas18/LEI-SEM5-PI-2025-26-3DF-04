using System.Threading.Tasks;

namespace PortManagement.Domain.Shared
{
    public interface IUnitOfWork
    {
        Task<int> CommitAsync();
    }
}