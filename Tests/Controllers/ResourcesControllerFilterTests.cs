using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Xunit;
using PortManagement.Controllers.Resources;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Shared;

namespace PortManagement.Tests.Controllers.Resources
{
    public class ResourcesControllerFilterTests
    {
        private readonly Mock<ResourceService> _mockService;
        private readonly ResourcesController _controller;

        public ResourcesControllerFilterTests()
        {
            _mockService = new Mock<ResourceService>();
            _controller = new ResourcesController(_mockService.Object);
        }

        [Fact]
        public async Task GetAll_WithKindFilterCrane_ReturnsOnlyCranes()
        {
            // Arrange
            var craneResources = new List<ResourceDto>
            {
                new ResourceDto { Code = "STS-01", TypeName = "STS_Crane", IsMovable = false },
                new ResourceDto { Code = "YARD-01", TypeName = "YardCrane", IsMovable = true }
            };

            _mockService
                .Setup(s => s.SearchWithFiltersAsync(null, "crane", null))
                .ReturnsAsync(craneResources);

            // Act
            var result = await _controller.GetAll(kind: "crane");

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedResources = Assert.IsAssignableFrom<IEnumerable<ResourceDto>>(okResult.Value);
            Assert.Equal(2, returnedResources.Count());
            Assert.All(returnedResources, r => 
                Assert.True(r.TypeName.Contains("Crane"), $"Expected crane but got {r.TypeName}"));
        }

        [Fact]
        public async Task GetAll_WithKindFilterTruck_ReturnsOnlyTrucks()
        {
            // Arrange
            var truckResources = new List<ResourceDto>
            {
                new ResourceDto { Code = "TRUCK-01", TypeName = "Truck", IsMovable = true },
                new ResourceDto { Code = "TRUCK-02", TypeName = "Truck", IsMovable = true }
            };

            _mockService
                .Setup(s => s.SearchWithFiltersAsync(null, "truck", null))
                .ReturnsAsync(truckResources);

            // Act
            var result = await _controller.GetAll(kind: "truck");

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedResources = Assert.IsAssignableFrom<IEnumerable<ResourceDto>>(okResult.Value);
            Assert.Equal(2, returnedResources.Count());
            Assert.All(returnedResources, r => 
                Assert.Equal("Truck", r.TypeName));
        }

        [Fact]
        public async Task GetAll_WithStatusFilter_ReturnsOnlyActiveResources()
        {
            // Arrange
            var activeResources = new List<ResourceDto>
            {
                new ResourceDto { Code = "RES-01", Status = ResourceStatus.Active },
                new ResourceDto { Code = "RES-02", Status = ResourceStatus.Active }
            };

            _mockService
                .Setup(s => s.SearchWithFiltersAsync(null, null, ResourceStatus.Active))
                .ReturnsAsync(activeResources);

            // Act
            var result = await _controller.GetAll(status: ResourceStatus.Active);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedResources = Assert.IsAssignableFrom<IEnumerable<ResourceDto>>(okResult.Value);
            Assert.Equal(2, returnedResources.Count());
            Assert.All(returnedResources, r => 
                Assert.Equal(ResourceStatus.Active, r.Status));
        }

        [Fact]
        public async Task GetAll_WithMultipleFilters_ReturnsCombinedResults()
        {
            // Arrange
            var filteredResources = new List<ResourceDto>
            {
                new ResourceDto 
                { 
                    Code = "CRANE-ACTIVE-01", 
                    TypeName = "STS_Crane",
                    Status = ResourceStatus.Active,
                    IsMovable = false
                }
            };

            _mockService
                .Setup(s => s.SearchWithFiltersAsync("CRANE", "crane", ResourceStatus.Active))
                .ReturnsAsync(filteredResources);

            // Act
            var result = await _controller.GetAll(
                search: "CRANE", 
                kind: "crane", 
                status: ResourceStatus.Active);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedResources = Assert.IsAssignableFrom<IEnumerable<ResourceDto>>(okResult.Value);
            Assert.Single(returnedResources);
            
            var resource = returnedResources.First();
            Assert.Contains("CRANE", resource.Code);
            Assert.Contains("Crane", resource.TypeName);
            Assert.Equal(ResourceStatus.Active, resource.Status);
        }

        [Fact]
        public async Task GetAll_WithNoFilters_ReturnsAllResources()
        {
            // Arrange
            var allResources = new List<ResourceDto>
            {
                new ResourceDto { Code = "RES-01" },
                new ResourceDto { Code = "RES-02" },
                new ResourceDto { Code = "RES-03" }
            };

            _mockService
                .Setup(s => s.SearchWithFiltersAsync(null, null, null))
                .ReturnsAsync(allResources);

            // Act
            var result = await _controller.GetAll();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedResources = Assert.IsAssignableFrom<IEnumerable<ResourceDto>>(okResult.Value);
            Assert.Equal(3, returnedResources.Count());
        }
    }
}
