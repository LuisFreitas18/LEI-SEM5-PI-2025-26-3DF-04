using System.Threading.Tasks;

namespace OEM.Domain.Shared
{
    public interface IUnitOfWork
    {
        Task<int> CommitAsync();
    }
}
