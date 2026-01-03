using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.DataRights
{
    public interface IDataRightsRequestRepository : IRepository<DataRightsRequest, DataRightsRequestId>
    {
        Task<List<DataRightsRequest>> GetByUserExternalIdAsync(string userExternalId);
        new Task<List<DataRightsRequest>> GetAllAsync();
        Task<List<DataRightsRequest>> GetPendingRequestsAsync();
    }
}
