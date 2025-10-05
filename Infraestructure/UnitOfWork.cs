using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Infrastructure
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly PortManagementDbContext _context;

        public UnitOfWork(PortManagementDbContext context)
        {
            this._context = context;
        }

        public async Task<int> CommitAsync()
        {
            return await this._context.SaveChangesAsync();
        }
    }
}