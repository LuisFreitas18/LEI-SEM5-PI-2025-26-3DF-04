using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Infrastructure.Shared;


namespace PortManagement.Infrastructure.ShippingAgents
{
    public class ShippingAgentRepresentativeRepository : BaseRepository<ShippingAgentRepresentative, ShippingAgentRepresentativeId>, IShippingAgentRepresentativeRepository
    {
        private readonly PortManagementDbContext _context;


        public ShippingAgentRepresentativeRepository(PortManagementDbContext context) : base(context.ShippingAgentRepresentatives)
        {
            _context = context;
        }


        public async Task<bool> ExistsWithEmailAsync(string email)
        {
            return await _context.ShippingAgentRepresentatives
                .AnyAsync(r => r.Credential.Email == email);
        }


        public async Task<bool> ExistsWithPhoneNumberAsync(string phoneNumber)
        {
            return await _context.ShippingAgentRepresentatives
                .AnyAsync(r => r.Credential.PhoneNumber == phoneNumber);
        }


        public async Task<bool> ExistsWithCitizenIdAsync(string citizenId)
        {
            return await _context.ShippingAgentRepresentatives
                .AnyAsync(r => r.Credential.CitizenId == citizenId);
        }

        // Override AddAsync from BaseRepository
        public new async Task AddAsync(ShippingAgentRepresentative representative)
        {
            await _context.ShippingAgentRepresentatives.AddAsync(representative);
            await _context.SaveChangesAsync();
        }

        // Override GetByIdAsync from BaseRepository
        public new async Task<ShippingAgentRepresentative> GetByIdAsync(ShippingAgentRepresentativeId id)
        {
            return await _context.ShippingAgentRepresentatives
                .FirstOrDefaultAsync(r => r.Id == id);
        }


        public async Task UpdateAsync(ShippingAgentRepresentative representative)
        {
            _context.ShippingAgentRepresentatives.Update(representative);
            await _context.SaveChangesAsync();
        }


        public async Task DeleteAsync(ShippingAgentRepresentativeId id)
        {
            var entity = await GetByIdAsync(id);
            if (entity != null)
            {
                _context.ShippingAgentRepresentatives.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}