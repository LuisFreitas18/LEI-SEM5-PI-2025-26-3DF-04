using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Xunit;
using PortManagement.Infrastructure;
using PortManagement.Infrastructure.ShippingAgents;
using PortManagement.Infrastructure.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;

namespace Tests.Integration
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = aplicação (Service + Repository + DB InMemory)
    /// Para as US: Organização de Agentes e Representantes
    /// </summary>
    public class ShippingAgentsIntegrationTests : IDisposable
    {
        private readonly PortManagementDbContext _context;
        private readonly ShippingAgentOrganizationRepository _orgRepo;
        private readonly ShippingAgentRepresentativeRepository _repRepo;
        private readonly UnitOfWork _uow;
        private readonly ShippingAgentOrganizationService _orgService;
        private readonly ShippingAgentRepresentativeService _repService;

        public ShippingAgentsIntegrationTests()
        {
            var options = new DbContextOptionsBuilder<PortManagementDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            _context = new PortManagementDbContext(options);
            _orgRepo = new ShippingAgentOrganizationRepository(_context);
            _repRepo = new ShippingAgentRepresentativeRepository(_context);
            _uow = new UnitOfWork(_context);
            _orgService = new ShippingAgentOrganizationService(_orgRepo, _repRepo, _uow);
            _repService = new ShippingAgentRepresentativeService(_repRepo, _uow);
        }

        [Fact]
        public async Task CreateOrganization_WithOneRepresentative_PersistsAndIncludesRep()
        {
            var createDto = new CreatingShippingAgentOrganizationDto
            {
                LegalName = "Atlantic Shipping, S.A.",
                AlternativeName = "Atlantic Shipping",
                Address = "Av. do Porto 100",
                TaxNumber = "ATL-PT-500001",
                Representatives = new List<CreatingShippingAgentRepresentativeDto>
                {
                    new CreatingShippingAgentRepresentativeDto("Maria Costa","PT123","Portugal","maria@atl.com","931111111")
                }
            };

            var result = await _orgService.CreateOrganizationAsync(createDto);

            Assert.NotNull(result);
            Assert.Single(result.Representatives);

            var persisted = (await _orgRepo.GetAllWithRepresentativesAsync()).First();
            Assert.Single(persisted.Representatives);
            Assert.Equal("ATL-PT-500001", persisted.TaxNumber);
        }

        [Fact]
        public async Task CreateOrganization_WithoutRepresentatives_ShouldThrow()
        {
            var createDto = new CreatingShippingAgentOrganizationDto
            {
                LegalName = "Empty Org",
                AlternativeName = "Empty",
                Address = "Nowhere",
                TaxNumber = "EMPTY-1",
                Representatives = new List<CreatingShippingAgentRepresentativeDto>()
            };

            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _orgService.CreateOrganizationAsync(createDto));
        }

        [Fact]
        public async Task AddRepresentative_ToExistingOrganization_Persists()
        {
            // Seed org with 1 rep
            var orgDto = new CreatingShippingAgentOrganizationDto
            {
                LegalName = "Blue Ocean",
                AlternativeName = "Blue",
                Address = "Rua do Oceano",
                TaxNumber = "BOL-PT-500002",
                Representatives = new List<CreatingShippingAgentRepresentativeDto>
                {
                    new CreatingShippingAgentRepresentativeDto("Tiago Silva","PT999","Portugal","tiago@blue.com","932222222")
                }
            };
            var created = await _orgService.CreateOrganizationAsync(orgDto);
            var orgId = new ShippingAgentOrganizationId(created.Id);

            // Add a second rep
            var repDto = new CreatingShippingAgentRepresentativeDto("Alice Smith","PT111","Portugal","alice@blue.com","933333333");
            await _orgService.AddRepresentativeAsync(orgId, repDto);

            var persisted = await _orgRepo.GetByIdWithRepresentativesAsync(orgId);
            Assert.Equal(2, persisted.Representatives.Count);
        }

        [Fact]
        public async Task DeactivateRepresentative_SetsActiveFalse()
        {
            // Seed org w/ rep
            var orgDto = new CreatingShippingAgentOrganizationDto
            {
                LegalName = "Org",
                AlternativeName = "Alt",
                Address = "Addr",
                TaxNumber = "TX-1",
                Representatives = new List<CreatingShippingAgentRepresentativeDto>
                {
                    new CreatingShippingAgentRepresentativeDto("Bob","CID","PT","bob@org.com","900000000")
                }
            };
            var created = await _orgService.CreateOrganizationAsync(orgDto);
            var org = await _orgRepo.GetByIdWithRepresentativesAsync(new ShippingAgentOrganizationId(created.Id));
            var rep = org.Representatives.First();

            await _repService.DeactivateAsync(rep.Id);

            var reloaded = await _repRepo.GetByIdAsync(rep.Id);
            Assert.False(reloaded.Active);
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
        }
    }
}

