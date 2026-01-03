using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.DataRights;
using PortManagement.Infrastructure.Shared;
using PortManagement.Infrastructure;

namespace PortManagement.Infraestructure.DataRights
{
    public class DataRightsRequestRepository : BaseRepository<DataRightsRequest, DataRightsRequestId>, IDataRightsRequestRepository
    {
        private readonly PortManagementDbContext _context;

        public DataRightsRequestRepository(PortManagementDbContext context) : base(context.DataRightsRequests)
        {
            _context = context;
        }

        public async Task<List<DataRightsRequest>> GetByUserExternalIdAsync(string userExternalId)
        {
            return await _context.DataRightsRequests
                .Where(r => r.UserExternalId == userExternalId)
                .OrderByDescending(r => r.RequestDate)
                .ToListAsync();
        }

        public async Task<List<DataRightsRequest>> GetAllAsync()
        {
            return await _context.DataRightsRequests
                .OrderByDescending(r => r.RequestDate)
                .ToListAsync();
        }

        public async Task<List<DataRightsRequest>> GetPendingRequestsAsync()
        {
            return await _context.DataRightsRequests
                .Where(r => r.Status == DataRightsRequestStatus.Pending)
                .OrderBy(r => r.RequestDate)
                .ToListAsync();
        }
    }
}
