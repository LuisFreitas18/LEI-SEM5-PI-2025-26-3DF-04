using System;
using System.Threading.Tasks;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;

namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class ShippingAgentRepresentativeService
    {
        private readonly IShippingAgentRepresentativeRepository _repository;

        public ShippingAgentRepresentativeService(IShippingAgentRepresentativeRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
        }

        public async Task<ShippingAgentRepresentative> RegisterRepresentativeAsync(
            RepresentativeName name,
            string citizenId,
            string nationality,
            string email,
            string phoneNumber)
        {
            if (await _repository.ExistsWithCitizenIdAsync(citizenId))
                throw new InvalidOperationException($"A representative with Citizen ID '{citizenId}' already exists.");

            var credentials = new CredentialReference(citizenId, nationality, email, phoneNumber);
            var representative = new ShippingAgentRepresentative(name, credentials);

            await _repository.AddAsync(representative);

            return representative;
        }

        public async Task UpdateRepresentativeAsync(
            ShippingAgentRepresentativeId id,
            RepresentativeName name,
            string citizenId,
            string nationality,
            string email,
            string phoneNumber)
        {
            var representative = await _repository.GetByIdAsync(id);
            if (representative == null)
                throw new InvalidOperationException("Representative not found.");

            representative.UpdateName(name);
            representative.UpdateCredential(new CredentialReference(citizenId, nationality, email, phoneNumber));

            await _repository.UpdateAsync(representative);
        }

        public async Task DeleteRepresentativeAsync(ShippingAgentRepresentativeId id)
        {
            var representative = await _repository.GetByIdAsync(id);
            if (representative == null)
                throw new InvalidOperationException("Representative not found.");

            await _repository.DeleteAsync(id);
        }
    }
}