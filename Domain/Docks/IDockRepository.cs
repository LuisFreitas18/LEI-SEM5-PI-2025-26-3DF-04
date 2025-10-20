using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Docks
{
    public interface IDockRepository : IRepository<Dock, DockId>
    {
        Task<bool> ExistsWithDockNameAsync(string dockName);
        Task<Dock> GetByDockNameAsync(string dockName);
        Task<bool> ExistsWithDockNameExceptIdAsync(string dockName, DockId excludeId);
        
        Task<bool> IsDockLinkedToStorageAreaAsync(string dockName, string storageAreaId);
    }
}