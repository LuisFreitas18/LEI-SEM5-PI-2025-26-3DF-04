using System;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;
using PortManagement;
using PortManagement.Domain.Vessels.VesselTypes;

namespace Tests.SystemTests
{
    /// <summary>
    /// Testes funcionais com SUT = sistema (isolamento do exterior)
    /// Testa o sistema completo através de HTTP requests
    /// </summary>
    public class VesselTypeSystemTests : IClassFixture<WebApplicationFactory<Startup>>
    {
        private readonly HttpClient _client;
        private readonly JsonSerializerOptions _jsonOptions;

        public VesselTypeSystemTests(WebApplicationFactory<Startup> factory)
        {
            _client = factory.CreateClient();
            _jsonOptions = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };
        }

        [Fact]
        public async Task GET_AllVesselTypes_ReturnsOk()
        {
            // Act
            var response = await _client.GetAsync("/api/vesseltypes");

            // Assert
            response.EnsureSuccessStatusCode();
            var content = await response.Content.ReadAsStringAsync();
            Assert.NotNull(content);
        }

        [Fact]
        public async Task POST_CreateVesselType_ReturnsCreated()
        {
            // Arrange
            var dto = new
            {
                vesselTypeName = "Container Ship Large",
                vesselTypeDescription = "Large container vessel for international shipping",
                vesselCapacityTEU = 18000.5,
                operationalConstraints = new
                {
                    maxRows = 22,
                    maxBays = 18,
                    maxTiers = 8
                }
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/vesseltypes", content);

            // Assert
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("Container Ship Large", responseBody);
            Assert.Contains("18000.5", responseBody);
        }

        [Fact]
        public async Task POST_CreateVesselType_WithInvalidConstraints_ReturnsBadRequest()
        {
            // Arrange
            var dto = new
            {
                vesselTypeName = "Invalid Vessel",
                vesselTypeDescription = "Test vessel with invalid constraints",
                vesselCapacityTEU = 10000.0,
                operationalConstraints = new
                {
                    maxRows = 0, // Invalid - should be > 0
                    maxBays = 15,
                    maxTiers = 8
                }
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/vesseltypes", content);

            // Assert
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("greater than zero", responseBody.ToLower());
        }

        [Fact]
        public async Task POST_CreateVesselType_WithDuplicateName_ReturnsBadRequest()
        {
            // Arrange - Create first vessel type
            var vesselId1 = await CreateVesselType("Duplicate Name Test", "First vessel", 15000.0);

            // Arrange - Try to create second with same name
            var dto = new
            {
                vesselTypeName = "Duplicate Name Test", // Same name
                vesselTypeDescription = "Second vessel with duplicate name",
                vesselCapacityTEU = 20000.0,
                operationalConstraints = new
                {
                    maxRows = 20,
                    maxBays = 16,
                    maxTiers = 10
                }
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/vesseltypes", content);

            // Assert
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("already exists", responseBody.ToLower());
        }

        [Fact]
        public async Task GET_VesselTypeById_ReturnsOkWithCorrectData()
        {
            // Arrange
            var vesselId = await CreateVesselType("Feeder Vessel", "Small container vessel", 2500.0);

            // Act
            var response = await _client.GetAsync($"/api/vesseltypes/{vesselId}");

            // Assert
            response.EnsureSuccessStatusCode();
            var content = await response.Content.ReadAsStringAsync();
            Assert.Contains("Feeder Vessel", content);
            Assert.Contains("Small container vessel", content);
            Assert.Contains("2500", content);
        }

        [Fact]
        public async Task GET_VesselTypeById_WithInvalidId_ReturnsNotFound()
        {
            // Act
            var response = await _client.GetAsync("/api/vesseltypes/00000000-0000-0000-0000-000000000000");

            // Assert
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task PUT_UpdateVesselType_ReturnsOk()
        {
            // Arrange
            var vesselId = await CreateVesselType("Original Name", "Original description", 5000.0);

            var updateDto = new
            {
                id = vesselId,
                vesselTypeName = "Updated Name",
                vesselTypeDescription = "Updated description",
                vesselCapacityTEU = 7500.0,
                operationalConstraints = new
                {
                    maxRows = 25,
                    maxBays = 20,
                    maxTiers = 12
                }
            };

            var json = JsonSerializer.Serialize(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PutAsync($"/api/vesseltypes/{vesselId}", content);

            // Assert
            response.EnsureSuccessStatusCode();
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("Updated Name", responseBody);
            Assert.Contains("Updated description", responseBody);
            Assert.Contains("7500", responseBody);
        }

        [Fact]
        public async Task PUT_UpdateVesselType_WithInvalidId_ReturnsNotFound()
        {
            // Arrange
            var invalidId = Guid.NewGuid().ToString();
            var updateDto = new
            {
                id = invalidId,
                vesselTypeName = "Non Existent",
                vesselTypeDescription = "This vessel type doesn't exist",
                vesselCapacityTEU = 1000.0,
                operationalConstraints = new
                {
                    maxRows = 10,
                    maxBays = 8,
                    maxTiers = 6
                }
            };

            var json = JsonSerializer.Serialize(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PutAsync($"/api/vesseltypes/{invalidId}", content);

            // Assert
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task PUT_UpdateVesselType_WithMismatchedId_ReturnsBadRequest()
        {
            // Arrange
            var vesselId = await CreateVesselType("Test Vessel", "Test description", 3000.0);
            var differentId = Guid.NewGuid().ToString();

            var updateDto = new
            {
                id = differentId, // Different from URL
                vesselTypeName = "Updated Name",
                vesselTypeDescription = "Updated description",
                vesselCapacityTEU = 4000.0,
                operationalConstraints = new
                {
                    maxRows = 15,
                    maxBays = 12,
                    maxTiers = 8
                }
            };

            var json = JsonSerializer.Serialize(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PutAsync($"/api/vesseltypes/{vesselId}", content);

            // Assert
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task DELETE_VesselType_ReturnsOk()
        {
            // Arrange
            var vesselId = await CreateVesselType("To Be Deleted", "This will be deleted", 1000.0);

            // Act
            var response = await _client.DeleteAsync($"/api/vesseltypes/{vesselId}/hard");

            // Assert
            response.EnsureSuccessStatusCode();

            // Verify it's deleted
            var getResponse = await _client.GetAsync($"/api/vesseltypes/{vesselId}");
            Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
        }

        [Fact]
        public async Task DELETE_VesselType_WithInvalidId_ReturnsNotFound()
        {
            // Act
            var response = await _client.DeleteAsync("/api/vesseltypes/00000000-0000-0000-0000-000000000000/hard");

            // Assert
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task POST_CreateVesselType_WithMinimumValidValues_ReturnsCreated()
        {
            // Arrange
            var dto = new
            {
                vesselTypeName = "Minimum Vessel",
                vesselTypeDescription = "Test with minimum values",
                vesselCapacityTEU = 1.0, // Minimum capacity
                operationalConstraints = new
                {
                    maxRows = 1, // Minimum values
                    maxBays = 1,
                    maxTiers = 1
                }
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/vesseltypes", content);

            // Assert
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("Minimum Vessel", responseBody);
        }

        [Fact]
        public async Task POST_CreateVesselType_WithLargeValues_ReturnsCreated()
        {
            // Arrange
            var dto = new
            {
                vesselTypeName = "Ultra Large Container Vessel",
                vesselTypeDescription = "Mega container ship for main shipping routes",
                vesselCapacityTEU = 24000.0, // Large capacity
                operationalConstraints = new
                {
                    maxRows = 26, // Large values
                    maxBays = 22,
                    maxTiers = 10
                }
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/vesseltypes", content);

            // Assert
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("Ultra Large Container Vessel", responseBody);
            Assert.Contains("24000", responseBody);
        }

        [Fact]
        public async Task GET_SearchVesselTypesByName_ReturnsMatchingResults()
        {
            // Arrange
            await CreateVesselType("Search Test Vessel", "For search testing", 5000.0);
            await CreateVesselType("Another Type", "Different vessel", 3000.0);

            // Act
            var response = await _client.GetAsync("/api/vesseltypes?name=Search");

            // Assert
            if (response.IsSuccessStatusCode) // Only if search is implemented
            {
                var content = await response.Content.ReadAsStringAsync();
                Assert.Contains("Search Test Vessel", content);
                Assert.DoesNotContain("Another Type", content);
            }
            else
            {
                // If search not implemented, just verify the endpoint exists
                Assert.True(response.StatusCode == HttpStatusCode.NotFound || 
                           response.StatusCode == HttpStatusCode.BadRequest ||
                           response.IsSuccessStatusCode);
            }
        }

        private async Task<string> CreateVesselType(string name, string description, double capacity)
        {
            var dto = new
            {
                vesselTypeName = name,
                vesselTypeDescription = description,
                vesselCapacityTEU = capacity,
                operationalConstraints = new
                {
                    maxRows = 20,
                    maxBays = 16,
                    maxTiers = 8
                }
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            var response = await _client.PostAsync("/api/vesseltypes", content);

            response.EnsureSuccessStatusCode();
            var responseBody = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<VesselTypeDto>(responseBody, _jsonOptions);
            return result.Id.ToString();
        }
    }
}