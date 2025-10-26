using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Moq;
using Xunit;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;

namespace Tests.Services
{
    public class ShippingAgentRepresentativeServiceTests
    {
        private readonly Mock<IShippingAgentRepresentativeRepository> _repo;
        private readonly Mock<IUnitOfWork> _uow;
        private readonly ShippingAgentRepresentativeService _service;

        public ShippingAgentRepresentativeServiceTests()
        {
            _repo = new Mock<IShippingAgentRepresentativeRepository>();
            _uow = new Mock<IUnitOfWork>();
            _service = new ShippingAgentRepresentativeService(_repo.Object, _uow.Object);
        }

        [Fact]
        public async Task RegisterRepresentativeAsync_WithDuplicateEmail_ShouldThrow()
        {
            _repo.Setup(r => r.ExistsWithEmailAsync("dup@mail.com")).ReturnsAsync(true);

            await Assert.ThrowsAsync<InvalidOperationException>(() =>
                _service.RegisterRepresentativeAsync(new RepresentativeName("Rep"), "C", "PT", "dup@mail.com", "900000000"));

            _uow.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task RegisterRepresentativeAsync_WithDuplicatePhone_ShouldThrow()
        {
            _repo.Setup(r => r.ExistsWithEmailAsync(It.IsAny<string>())).ReturnsAsync(false);
            _repo.Setup(r => r.ExistsWithPhoneNumberAsync("999")).ReturnsAsync(true);

            await Assert.ThrowsAsync<InvalidOperationException>(() =>
                _service.RegisterRepresentativeAsync(new RepresentativeName("Rep"), "C", "PT", "ok@mail.com", "999"));

            _uow.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateRepresentativeAsync_WithExistingRep_ShouldCommit()
        {
            var id = new ShippingAgentRepresentativeId(Guid.NewGuid());
            var rep = new ShippingAgentRepresentative(new RepresentativeName("Old"), new CredentialReference("c","n","old@mail.com","900"));
            _repo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            await _service.UpdateRepresentativeAsync(id, new RepresentativeName("New"), "c2", "n2", "new@mail.com", "901");

            _uow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task DeactivateAsync_WithExistingRep_ShouldSetInactive()
        {
            var id = new ShippingAgentRepresentativeId(Guid.NewGuid());
            var rep = new ShippingAgentRepresentative(new RepresentativeName("Rep"), new CredentialReference("c","n","mail@mail.com","900"));
            _repo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            await _service.DeactivateAsync(id);

            Assert.False(rep.Active);
            _uow.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnReps()
        {
            _repo.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<ShippingAgentRepresentative>
            {
                new ShippingAgentRepresentative(new RepresentativeName("A"), new CredentialReference("c","n","a@mail.com","900"))
            });

            var result = await _service.GetAllAsync();

            Assert.Single(result);
        }
    }
}

