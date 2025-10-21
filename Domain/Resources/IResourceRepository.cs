using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public interface IResourceRepository : IRepository<Resource, ResourceCode>
    {
        Task<bool> ExistsWithCodeAsync(string code);
        Task<Resource> GetByCodeAsync(string code);
        Task<bool> ExistsWithCodeExceptIdAsync(string code, ResourceCode excludeId);
        Task<List<Resource>> SearchByCodeOrDescriptionAsync(string searchTerm);
        Task<List<Resource>> GetActiveResourcesAsync();
        Task<List<Resource>> GetResourcesByStatusAsync(ResourceStatus status);
        Task<List<Resource>> GetResourcesByTypeAsync(bool isMovable);
        Task<List<Resource>> GetResourcesRequiringQualificationAsync(string qualificationCode);

        Task<List<Resource>> GetResourcesAssignedToDockAsync(string dockId);

        Task<List<Resource>> GetUnassignedResourcesAsync();
    }
}