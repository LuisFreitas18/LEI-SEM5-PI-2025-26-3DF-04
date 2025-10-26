using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Moq;
using Xunit;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;

namespace Tests.Services
{
    public class ShippingAgentOrganizationServiceTests
    {
        private readonly Mock<IShippingAgentOrganizationRepository> _orgRepo;
        private readonly Mock<IShippingAgentRepresentativeRepository> _repRepo;
        private readonly Mock<IUnitOfWork> _uow;
        private readonly ShippingAgentOrganizationService _service;

        public ShippingAgentOrganizationServiceTests()
        {
            _orgRepo = new Mock<IShippingAgentOrganizationRepository>();
            _repRepo = new Mock<IShippingAgentRepresentativeRepository>();
            _uow = new Mock<IUnitOfWork>();
            _service = new ShippingAgentOrganizationService(_orgRepo.Object, _repRepo.Object, _uow.Object);
        }

        [Fact]
        public async Task CreateOrganizationAsync_WithValidData_ShouldCreateWithRepresentatives()
        {
            // Arrange
            var dto = new CreatingShippingAgentOrganizationDto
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

            _orgRepo.Setup(r => r.ExistsWithTaxNumberAsync(dto.TaxNumber)).ReturnsAsync(false);
            _repRepo.Setup(r => r.ExistsWithEmailAsync(It.IsAny<string>())).ReturnsAsync(false);
            _repRepo.Setup(r => r.ExistsWithPhoneNumberAsync(It.IsAny<string>())).ReturnsAsync(false);
            _orgRepo.Setup(r => r.AddAsync(It.IsAny<ShippingAgentOrganization>()))
                    .ReturnsAsync((ShippingAgentOrganization o) => o);

            // Act
            var result = await _service.CreateOrganizationAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.LegalName, result.LegalName);
            Assert.Single(result.Representatives);
            _orgRepo.Verify(r => r.AddAsync(It.IsAny<ShippingAgentOrganization>()), Times.Once);
            _uow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task CreateOrganizationAsync_WithDuplicateTaxNumber_ShouldThrow()
        {
            var dto = new CreatingShippingAgentOrganizationDto
            {
                LegalName = "Blue Ocean",
                AlternativeName = "Blue Ocean",
                Address = "Rua do Mar 1",
                TaxNumber = "BOL-PT-500002",
                Representatives = new List<CreatingShippingAgentRepresentativeDto>
                {
                    new CreatingShippingAgentRepresentativeDto("Tiago Silva","PT987","Portugal","tiago@blue.com","932222222")
                }
            };

            _orgRepo.Setup(r => r.ExistsWithTaxNumberAsync(dto.TaxNumber)).ReturnsAsync(true);

            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.CreateOrganizationAsync(dto));
            _orgRepo.Verify(r => r.AddAsync(It.IsAny<ShippingAgentOrganization>()), Times.Never);
            _uow.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task CreateOrganizationAsync_WithoutRepresentatives_ShouldThrow()
        {
            var dto = new CreatingShippingAgentOrganizationDto
            {
                LegalName = "No Reps Org",
                AlternativeName = "No Reps",
                Address = "Somewhere",
                TaxNumber = "NR-1",
                Representatives = new List<CreatingShippingAgentRepresentativeDto>()
            };

            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.CreateOrganizationAsync(dto));
        }

        [Fact]
        public async Task AddRepresentativeAsync_WithValidData_ShouldAdd()
        {
            // Arrange
            var orgId = new ShippingAgentOrganizationId(Guid.NewGuid());
            var org = new ShippingAgentOrganization("Org","Alt","Addr","TX-1",
                new List<ShippingAgentRepresentative>{ new ShippingAgentRepresentative(new RepresentativeName("Existing"), new CredentialReference("c","n","e@e.com","900000000"))});

            _orgRepo.Setup(r => r.GetByIdAsync(orgId)).ReturnsAsync(org);
            _repRepo.Setup(r => r.ExistsWithEmailAsync(It.IsAny<string>())).ReturnsAsync(false);
            _repRepo.Setup(r => r.ExistsWithPhoneNumberAsync(It.IsAny<string>())).ReturnsAsync(false);

            var repDto = new CreatingShippingAgentRepresentativeDto("Alice","CID","PT","alice@org.com","911111111");

            // Act
            await _service.AddRepresentativeAsync(orgId, repDto);

            // Assert
            Assert.Contains(org.Representatives, r => r.Credential.Email == repDto.Email);
            _uow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddRepresentativeAsync_WithDuplicateEmail_ShouldThrow()
        {
            var orgId = new ShippingAgentOrganizationId(Guid.NewGuid());
            var org = new ShippingAgentOrganization("Org","Alt","Addr","TX-1",
                new List<ShippingAgentRepresentative>{ new ShippingAgentRepresentative(new RepresentativeName("Existing"), new CredentialReference("c","n","dup@e.com","900000000"))});

            _orgRepo.Setup(r => r.GetByIdAsync(orgId)).ReturnsAsync(org);
            _repRepo.Setup(r => r.ExistsWithEmailAsync("dup@e.com")).ReturnsAsync(true);

            var repDto = new CreatingShippingAgentRepresentativeDto("Bob","CID","PT","dup@e.com","922222222");

            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.AddRepresentativeAsync(orgId, repDto));
            _uow.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task GetAllAsync_ShouldMapRepresentatives()
        {
            var org = new ShippingAgentOrganization("Org","Alt","Addr","TX-1",
                new List<ShippingAgentRepresentative>{ new ShippingAgentRepresentative(new RepresentativeName("Rep"), new CredentialReference("c","n","mail@x.com","933333333"))});

            _orgRepo.Setup(r => r.GetAllWithRepresentativesAsync()).ReturnsAsync(new List<ShippingAgentOrganization>{ org });

            var result = await _service.GetAllAsync();

            Assert.Single(result);
            Assert.Single(result.First().Representatives);
        }
    }
}

