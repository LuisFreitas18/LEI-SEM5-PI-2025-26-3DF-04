using System;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;
using PortManagement;
using PortManagement.Domain.Qualifications;

namespace Controllers.Tests.SystemTests
{
    /// <summary>
    /// Testes funcionais com SUT = sistema (isolamento do exterior)
    /// Testa o sistema completo de Qualifications através de HTTP requests
    /// </summary>
    public class QualificationSystemTests : IClassFixture<WebApplicationFactory<Startup>>
    {
        private readonly HttpClient _client;
        private readonly JsonSerializerOptions _jsonOptions;

        public QualificationSystemTests(WebApplicationFactory<Startup> factory)
        {
            _client = factory.CreateClient();
            _jsonOptions = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };
        }

        [Fact]
        public async Task GET_AllQualifications_ReturnsOk()
        {
            // Act
            var response = await _client.GetAsync("/api/qualifications");

            // Assert
            response.EnsureSuccessStatusCode();
            var content = await response.Content.ReadAsStringAsync();
            Assert.NotNull(content);
        }

        [Fact]
        public async Task POST_CreateQualification_ReturnsCreated()
        {
            // Arrange
            var dto = new
            {
                code = "TESTQUAL",
                name = "Test Qualification"
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/qualifications", content);

            // Assert
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("TESTQUAL", responseBody);
            Assert.Contains("Test Qualification", responseBody);
        }

        [Fact]
        public async Task POST_CreateQualification_WithDuplicateCode_ReturnsBadRequest()
        {
            // Arrange
            var code = $"DUP{Guid.NewGuid().ToString().Substring(0, 8)}";
            await CreateQualification(code, "Original");

            var dto = new { code, name = "Duplicate Attempt" };
            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/qualifications", content);

            // Assert
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("already exists", responseBody.ToLower());
        }

        [Fact]
        public async Task POST_CreateQualification_WithEmptyName_ReturnsBadRequest()
        {
            // Arrange
            var dto = new
            {
                code = "EMPTYNAME",
                name = ""
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/qualifications", content);

            // Assert
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task GET_QualificationByCode_ReturnsOkWithCorrectData()
        {
            // Arrange
            var code = $"GET{Guid.NewGuid().ToString().Substring(0, 8).ToUpper()}";
            await CreateQualification(code, "Get Test Qualification");

            // Act
            var response = await _client.GetAsync($"/api/qualifications/{code}");

            // Assert
            response.EnsureSuccessStatusCode();
            var content = await response.Content.ReadAsStringAsync();
            Assert.Contains(code, content);
            Assert.Contains("Get Test Qualification", content);
        }

        [Fact]
        public async Task GET_QualificationByCode_WithInvalidCode_ReturnsNotFound()
        {
            // Act
            var response = await _client.GetAsync("/api/qualifications/INVALID999");

            // Assert
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task PUT_UpdateQualification_ReturnsOk()
        {
            // Arrange
            var code = $"UPD{Guid.NewGuid().ToString().Substring(0, 8)}";
            await CreateQualification(code, "Original Name");

            var updateDto = new
            {
                code,
                name = "Updated Name"
            };

            var json = JsonSerializer.Serialize(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PutAsync($"/api/qualifications/{code}", content);

            // Assert
            response.EnsureSuccessStatusCode();
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("Updated Name", responseBody);
        }

        [Fact]
        public async Task PUT_UpdateQualification_WithInvalidCode_ReturnsNotFound()
        {
            // Arrange
            var updateDto = new
            {
                code = "NOTFOUND",
                name = "Some Name"
            };

            var json = JsonSerializer.Serialize(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PutAsync("/api/qualifications/NOTFOUND", content);

            // Assert
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task CodeNormalization_ConvertsToUpperCase()
        {
            // Arrange
            var dto = new
            {
                code = "lowercase",
                name = "Test Lowercase"
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/qualifications", content);

            // Assert
            response.EnsureSuccessStatusCode();
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("LOWERCASE", responseBody);
            Assert.DoesNotContain("\"code\":\"lowercase\"", responseBody);
        }

        [Fact]
        public async Task NameNormalization_TrimsAndCollapsesSpaces()
        {
            // Arrange
            var code = $"SPC{Guid.NewGuid().ToString().Substring(0, 8)}";
            var dto = new
            {
                code,
                name = "  Multiple    Spaces   Here  "
            };

            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/qualifications", content);

            // Assert
            response.EnsureSuccessStatusCode();
            var responseBody = await response.Content.ReadAsStringAsync();
            Assert.Contains("Multiple Spaces Here", responseBody);
        }

        private async Task CreateQualification(string code, string name)
        {
            var dto = new { code, name };
            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            await _client.PostAsync("/api/qualifications", content);
        }
    }
}
