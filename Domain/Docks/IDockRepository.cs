using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Docks
{
    public interface IDockRepository : IRepository<Dock, DockId>
    {
    }
}