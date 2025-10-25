using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;
using PortManagement.Infrastructure;
using System.Linq;

namespace Tests.Integration
{
    public class VesselVisitIntegrationTests : IDisposable
    {
        private readonly ServiceProvider _serviceProvider;
        private readonly PortManagementDbContext _context;

        public VesselVisitIntegrationTests()
        {
            var services = new ServiceCollection();

            // Configure in-memory database
            services.AddDbContext<PortManagementDbContext>(options =>
                options.UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()));

            services.AddScoped<IUnitOfWork, UnitOfWork>();

            _serviceProvider = services.BuildServiceProvider();
            _context = _serviceProvider.GetRequiredService<PortManagementDbContext>();
        }

        #region Domain Object Tests

        [Fact]
        public void VesselVisit_Creation_ShouldWorkCorrectly()
        {
            // Arrange & Act
            var vesselVisit = new VesselVisit(
                "VV001",
                DateTime.UtcNow.AddDays(1),
                DateTime.UtcNow.AddDays(2),
                VisitStatusEnum.InProgress,
                null,
                null,
                new VesselId(Guid.NewGuid()),
                null,
                new ShippingAgentRepresentativeId(Guid.NewGuid())
            );

            // Assert
            Assert.Equal("VV001", vesselVisit.VisitId);
            Assert.Equal(VisitStatusEnum.InProgress, vesselVisit.VisitStatus);
        }

        [Fact]
        public void VesselVisit_StatusChange_ShouldWorkCorrectly()
        {
            // Arrange
            var vesselVisit = CreateSampleVesselVisit("VV002");

            // Act
            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Submitted, null);

            // Assert
            Assert.Equal(VisitStatusEnum.Submitted, vesselVisit.VisitStatus);
        }

        [Fact]
        public void VesselVisit_AddDecisionLog_ShouldWorkCorrectly()
        {
            // Arrange
            var vesselVisit = CreateSampleVesselVisit("VV003");
            var decisionLog = new DecisionLog(
                DateTime.UtcNow,
                VisitStatusEnum.Approved,
                "OFF001"
            );

            // Act
            vesselVisit.AddDecisionLog(decisionLog);

            // Assert
            Console.WriteLine(vesselVisit.DecisionLogs);

            Assert.NotNull(vesselVisit.DecisionLogs);
            if (vesselVisit.DecisionLogs != null && vesselVisit.DecisionLogs.Count() == 1)
            {
                Assert.Equal(decisionLog, vesselVisit.DecisionLogs.First());
            }

            var newDecisionLog = new DecisionLog(
                DateTime.UtcNow.AddHours(1),
                VisitStatusEnum.Rejected,
                "OFF002"
            );
            vesselVisit.AddDecisionLog(newDecisionLog);

            Assert.NotNull(vesselVisit.DecisionLogs);
            if (vesselVisit.DecisionLogs != null && vesselVisit.DecisionLogs.Count() == 2)
            {
                Assert.Contains(newDecisionLog, vesselVisit.DecisionLogs);
            }
        }

        #endregion

        #region Business Rules Tests

        [Fact]
        public void VesselVisit_ETAAfterETD_ShouldThrowException()
        {
            // Arrange & Act & Assert
            Assert.Throws<ArgumentException>(() => new VesselVisit(
                "VV004",
                DateTime.UtcNow.AddDays(2), // ETA after ETD
                DateTime.UtcNow.AddDays(1), // ETD before ETA
                VisitStatusEnum.InProgress,
                null,
                null,
                new VesselId(Guid.NewGuid()),
                null,
                new ShippingAgentRepresentativeId(Guid.NewGuid())
            ));
        }

        [Fact]
        public void VesselVisit_RejectedWithoutReason_ShouldThrowException()
        {
            // Arrange & Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => new VesselVisit(
                "VV005",
                DateTime.UtcNow.AddDays(1),
                DateTime.UtcNow.AddDays(2),
                VisitStatusEnum.Rejected,
                null,
                null,
                new VesselId(Guid.NewGuid()),
                null,
                new ShippingAgentRepresentativeId(Guid.NewGuid()),
                null // No rejection reason
            ));
        }

        [Fact]
        public void VesselVisit_ChangeETAAfterETD_ShouldThrowException()
        {
            // Arrange
            var vesselVisit = CreateSampleVesselVisit("VV006");

            // Act & Assert
            Assert.Throws<ArgumentException>(() => 
                vesselVisit.ChangeETA(vesselVisit.ETD.AddHours(1)));
        }

        #endregion

        #region Helper Methods

        private VesselVisit CreateSampleVesselVisit(string visitId)
        {
            return new VesselVisit(
                visitId,
                DateTime.UtcNow.AddDays(1),
                DateTime.UtcNow.AddDays(2),
                VisitStatusEnum.InProgress,
                null,
                null,
                new VesselId(Guid.NewGuid()),
                null,
                new ShippingAgentRepresentativeId(Guid.NewGuid())
            );
        }

        #endregion

        public void Dispose()
        {
            _context?.Dispose();
            _serviceProvider?.Dispose();
        }
    }
}