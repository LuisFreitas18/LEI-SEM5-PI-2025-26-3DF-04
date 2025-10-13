using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StorageAreas
{
    public interface IStorageAreaRepository : IRepository<StorageArea, StorageAreaId>
    {
        Task<bool> ExistsWithAreaIdAsync(string areaId);
        Task<StorageArea> GetByAreaIdAsync(string areaId);
        Task<bool> ExistsWithAreaIdExceptIdAsync(string areaId, StorageAreaId excludeId);
    }
}