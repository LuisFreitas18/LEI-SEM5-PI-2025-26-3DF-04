using PortManagement.Domain.ShippingAgents.Representatives;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public class ShippingAgentOrganizationService
    {
        private readonly IShippingAgentOrganizationRepository _organizationRepository;
        private readonly IShippingAgentRepresentativeRepository _representativeRepository;
        private readonly IUnitOfWork _unitOfWork;

        
        public ShippingAgentOrganizationService(
            IShippingAgentOrganizationRepository organizationRepository,
            IShippingAgentRepresentativeRepository representativeRepository,
            IUnitOfWork unitOfWork)
        {
            _organizationRepository = organizationRepository;
            _representativeRepository = representativeRepository;
            _unitOfWork = unitOfWork;
        }

        // Create new Shipping Agent Organization with representatives
        public async Task<ShippingAgentOrganizationDto> CreateOrganizationAsync(CreatingShippingAgentOrganizationDto dto)
        {
            if (dto.Representatives == null || !dto.Representatives.Any())
                throw new BusinessRuleValidationException("At least one representative is required.");

            if (await _organizationRepository.ExistsWithTaxNumberAsync(dto.TaxNumber))
                throw new BusinessRuleValidationException($"An organization with Tax Number '{dto.TaxNumber}' already exists.");

            // Create representative entities
            var reps = new List<ShippingAgentRepresentative>();
            foreach (var r in dto.Representatives)
            {
                if (await _representativeRepository.ExistsWithEmailAsync(r.Email))
                    throw new BusinessRuleValidationException($"Representative email '{r.Email}' is already registered.");

                if (await _representativeRepository.ExistsWithPhoneNumberAsync(r.PhoneNumber))
                    throw new BusinessRuleValidationException($"Representative phone '{r.PhoneNumber}' is already registered.");

                reps.Add(new ShippingAgentRepresentative(
                    new RepresentativeName(r.Name),
                    new CredentialReference(r.CitizenId, r.Nationality, r.Email, r.PhoneNumber)
                ));
            }

            var org = new ShippingAgentOrganization(dto.LegalName, dto.AlternativeName, dto.Address, dto.TaxNumber, reps);

            // Assign reps to org to enforce one-org rule
            foreach (var rep in org.Representatives)
            {
                rep.AssignToOrganization(org.Id);
            }

            await _organizationRepository.AddAsync(org);
            await _unitOfWork.CommitAsync();

            return new ShippingAgentOrganizationDto
            {
                Id = org.Id.AsGuid(),
                LegalName = org.LegalName,
                AlternativeName = org.AlternativeName,
                Address = org.Address,
                TaxNumber = org.TaxNumber,
                Representatives = org.Representatives.Select(r => new ShippingAgentRepresentativeDto
                {
                    Id = r.Id.AsGuid().ToString(),
                    Name = r.Name.Value,
                    CitizenId = r.Credential.CitizenId,
                    Nationality = r.Credential.Nationality,
                    Email = r.Credential.Email,
                    PhoneNumber = r.Credential.PhoneNumber,
                    Active = r.Active
                }).ToList()
            };
        }
        public async Task<IEnumerable<ShippingAgentOrganizationDto>> GetAllAsync()
        {
            var orgs = await _organizationRepository.GetAllWithRepresentativesAsync();
            return orgs.Select(org => new ShippingAgentOrganizationDto
            {
                Id = org.Id.AsGuid(),
                LegalName = org.LegalName,
                AlternativeName = org.AlternativeName,
                Address = org.Address,
                TaxNumber = org.TaxNumber,
                Representatives = org.Representatives.Select(r => new ShippingAgentRepresentativeDto
                {
                    Id = r.Id.AsGuid().ToString(),
                    Name = r.Name.Value,
                    CitizenId = r.Credential.CitizenId,
                    Nationality = r.Credential.Nationality,
                    Email = r.Credential.Email,
                    PhoneNumber = r.Credential.PhoneNumber,
                    Active = r.Active
                }).ToList()
            });
        }

        public async Task<IEnumerable<ShippingAgentOrganizationDto>> SearchAsync(
            string legalName, string alternativeName, string taxNumber)
        {
            // Call the repository to get filtered organizations
            var orgs = await _organizationRepository.SearchAsync(legalName, alternativeName, taxNumber);

            // Map domain entities to DTOs
            return orgs.Select(org => new ShippingAgentOrganizationDto
            {
                Id = org.Id.AsGuid(),
                LegalName = org.LegalName,
                AlternativeName = org.AlternativeName,
                Address = org.Address,
                TaxNumber = org.TaxNumber,
                Representatives = org.Representatives.Select(r => new ShippingAgentRepresentativeDto
                {
                    Id = r.Id.AsGuid().ToString(),
                    Name = r.Name.Value,
                    CitizenId = r.Credential.CitizenId,
                    Nationality = r.Credential.Nationality,
                    Email = r.Credential.Email,
                    PhoneNumber = r.Credential.PhoneNumber,
                    Active = r.Active
                }).ToList()
            });
        }
        // Add a representative to an existing organization
        public async Task AddRepresentativeAsync(ShippingAgentOrganizationId organizationId, CreatingShippingAgentRepresentativeDto repDto)
        {
            var org = await _organizationRepository.GetByIdAsync(organizationId);
            if (org == null)
                throw new BusinessRuleValidationException("Organization not found.");

            if (await _representativeRepository.ExistsWithEmailAsync(repDto.Email))
                throw new BusinessRuleValidationException($"Representative email '{repDto.Email}' is already registered.");

            if (await _representativeRepository.ExistsWithPhoneNumberAsync(repDto.PhoneNumber))
                throw new BusinessRuleValidationException($"Representative phone '{repDto.PhoneNumber}' is already registered.");

            var rep = new ShippingAgentRepresentative(
                new RepresentativeName(repDto.Name),
                new CredentialReference(repDto.CitizenId, repDto.Nationality, repDto.Email, repDto.PhoneNumber)
            );

            org.AddRepresentative(rep);

            await _unitOfWork.CommitAsync();
        }
        
    
        public async Task<ShippingAgentOrganizationDto> GetByIdAsync(ShippingAgentOrganizationId id)
        {
            var org = await _organizationRepository.GetByIdWithRepresentativesAsync(id);
            if (org == null) return null;

            return new ShippingAgentOrganizationDto
            {
                Id = org.Id.AsGuid(),
                LegalName = org.LegalName,
                AlternativeName = org.AlternativeName,
                Address = org.Address,
                TaxNumber = org.TaxNumber,
                Representatives = org.Representatives.Select(r => new ShippingAgentRepresentativeDto
                {
                    Id = r.Id.AsGuid().ToString(),
                    Name = r.Name.Value,
                    CitizenId = r.Credential.CitizenId,
                    Nationality = r.Credential.Nationality,
                    Email = r.Credential.Email,
                    PhoneNumber = r.Credential.PhoneNumber,
                    Active = r.Active
                }).ToList()
            };
        }
    }
}