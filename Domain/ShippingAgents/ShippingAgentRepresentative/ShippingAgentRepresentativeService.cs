using System;
using PortManagement.Domain.ShippingAgents.Representatives;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;

namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class ShippingAgentRepresentativeService
    {
        private readonly IShippingAgentRepresentativeRepository _representativeRepository;
        private readonly IUnitOfWork _unitOfWork;

        public ShippingAgentRepresentativeService(
            IShippingAgentRepresentativeRepository representativeRepository,
            IUnitOfWork unitOfWork)
        {
            _representativeRepository = representativeRepository;
            _unitOfWork = unitOfWork;
        }

        // Register a new representative
        public async Task<ShippingAgentRepresentative> RegisterRepresentativeAsync(
            RepresentativeName name,
            string citizenId,
            string nationality,
            string email,
            string phoneNumber)
        {
            if (await _representativeRepository.ExistsWithEmailAsync(email))
                throw new InvalidOperationException($"Representative email '{email}' is already registered.");

            if (await _representativeRepository.ExistsWithPhoneNumberAsync(phoneNumber))
                throw new InvalidOperationException($"Representative phone '{phoneNumber}' is already registered.");

            var rep = new ShippingAgentRepresentative(
                name,
                new CredentialReference(citizenId, nationality, email, phoneNumber)
            );

            await _representativeRepository.AddAsync(rep);
            await _unitOfWork.CommitAsync();

            return rep;
        }

        // Get a representative by ID
        public async Task<ShippingAgentRepresentative> GetByIdAsync(ShippingAgentRepresentativeId id)
        {
            return await _representativeRepository.GetByIdAsync(id);
        }

        // Update an existing representative
        public async Task UpdateRepresentativeAsync(
            ShippingAgentRepresentativeId id,
            RepresentativeName name,
            string citizenId,
            string nationality,
            string email,
            string phoneNumber)
        {
            var rep = await _representativeRepository.GetByIdAsync(id);
            if (rep == null)
                throw new InvalidOperationException("Representative not found.");

            rep.UpdateDetails(name, citizenId, nationality, email, phoneNumber);

            await _unitOfWork.CommitAsync();
        }

        // ✅ Get all representatives (new method)
        public async Task<IEnumerable<ShippingAgentRepresentative>> GetAllAsync()
        {
            var reps = await _representativeRepository.GetAllAsync();
            return reps;
        }

        public async Task DeactivateAsync(ShippingAgentRepresentativeId id)
        {
            var rep = await _representativeRepository.GetByIdAsync(id);
            if (rep == null)
                throw new InvalidOperationException("Representative not found.");

            rep.Deactivate();
            await _unitOfWork.CommitAsync();
        }

        public async Task ReactivateAsync(ShippingAgentRepresentativeId id)
        {
            var rep = await _representativeRepository.GetByIdAsync(id);
            if (rep == null)
                throw new InvalidOperationException("Representative not found.");

            rep.Reactivate();
            await _unitOfWork.CommitAsync();
        }
    }
}