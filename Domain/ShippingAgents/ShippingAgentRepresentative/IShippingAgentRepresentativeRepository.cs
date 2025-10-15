using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public interface IShippingAgentRepresentativeRepository
    {
        Task AddAsync(ShippingAgentRepresentative representative);
        Task<ShippingAgentRepresentative> GetByIdAsync(ShippingAgentRepresentativeId id);
        Task<bool> ExistsWithEmailAsync(string email);
        Task<bool> ExistsWithPhoneNumberAsync(string phoneNumber);
        Task<bool> ExistsWithCitizenIdAsync(string citizenId);
        Task<List<ShippingAgentRepresentative>> GetAllAsync();
        // Add these to support the service
        Task UpdateAsync(ShippingAgentRepresentative representative);
        Task DeleteAsync(ShippingAgentRepresentativeId id);
    }
}