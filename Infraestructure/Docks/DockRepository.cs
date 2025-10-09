using PortManagement.Domain.Docks;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Docks
{
    public class DockRepository : BaseRepository<Dock, DockId>, IDockRepository
    {
        public DockRepository(PortManagementDbContext context) : base(context.Docks)
        {
        }
    }
}