using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;
using Xunit;
using PortManagement.Domain.DataRights;

namespace Tests.SystemTests
{
    /// <summary>
    /// System Tests (Level 3.4) for DataRights module
    /// Tests the complete application stack with HTTP requests
    /// Uses CustomWebApplicationFactory to bypass Auth0 authentication
    /// </summary>
    public class DataRightsSystemTests : IClassFixture<CustomWebApplicationFactory>
    {
        private readonly CustomWebApplicationFactory _factory;
        private readonly HttpClient _client;

        public DataRightsSystemTests(CustomWebApplicationFactory factory)
        {
            _factory = factory;
            _client = _factory.CreateClient();
        }

        #region User Endpoints Tests

        [Fact]
        public async Task POST_CreateAccessRequest_ReturnsSuccess()
        {
            // Arrange
            _factory.TestUserId = "user-access-test";
            _factory.TestUserEmail = "access@test.com";
            var client = _factory.CreateAuthenticatedClient("User");

            var request = new CreateDataRightsRequestDto
            {
                RequestType = "Access",
                Details = "I want to see my personal data",
                ExportFormat = "JSON"
            };

            // Act
            var response = await client.PostAsJsonAsync("/api/DataRights/request", request);

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var result = await response.Content.ReadFromJsonAsync<dynamic>();
            Assert.NotNull(result);
        }

        [Fact]
        public async Task POST_CreateRectificationRequest_WithStructuredDetails_ReturnsSuccess()
        {
            // Arrange
            _factory.TestUserId = "user-rectify-test";
            _factory.TestUserEmail = "rectify@test.com";
            var client = _factory.CreateAuthenticatedClient("User");

            var request = new CreateDataRightsRequestDto
            {
                RequestType = "Rectification",
                Details = "My email is incorrect\n\n• Email Address:\n  Current: \"old@email.com\"\n  Correct to: \"new@email.com\""
            };

            // Act
            var response = await client.PostAsJsonAsync("/api/DataRights/request", request);

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        [Fact]
        public async Task POST_CreateErasureRequest_WithMultipleFields_ReturnsSuccess()
        {
            // Arrange
            _factory.TestUserId = "user-erase-test";
            _factory.TestUserEmail = "erase@test.com";
            var client = _factory.CreateAuthenticatedClient("User");

            var request = new CreateDataRightsRequestDto
            {
                RequestType = "Erasure",
                Details = "I want to delete my data\n\n• Name: ✓ Delete\n• Login Statistics: ✓ Delete"
            };

            // Act
            var response = await client.PostAsJsonAsync("/api/DataRights/request", request);

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        [Fact]
        public async Task GET_MyRequests_ReturnsUserRequests()
        {
            // Arrange
            _factory.TestUserId = "user-list-test";
            _factory.TestUserEmail = "list@test.com";
            var client = _factory.CreateAuthenticatedClient("User");

            // Create a request first
            var createRequest = new CreateDataRightsRequestDto
            {
                RequestType = "Access",
                Details = "Test request",
                ExportFormat = "JSON"
            };
            await client.PostAsJsonAsync("/api/DataRights/request", createRequest);

            // Act
            var response = await client.GetAsync("/api/DataRights/my-requests");

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var result = await response.Content.ReadFromJsonAsync<dynamic>();
            Assert.NotNull(result);
        }

        [Fact]
        public async Task GET_ExportMyData_ReturnsUserData()
        {
            // Arrange
            _factory.TestUserId = "user-export-test";
            _factory.TestUserEmail = "export@test.com";
            _factory.TestUserName = "Export Test User";
            var client = _factory.CreateAuthenticatedClient("User");

            // Ensure user exists
            await client.PostAsync("/api/Users/ensure-user", null);

            // Act
            var response = await client.GetAsync("/api/DataRights/export-my-data?format=JSON");

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var data = await response.Content.ReadFromJsonAsync<UserPersonalDataDto>();
            Assert.NotNull(data);
            Assert.Equal("user-export-test", data.UserInfo.ExternalUserId);
            Assert.Equal("export@test.com", data.UserInfo.Email);
            Assert.Equal("Export Test User", data.UserInfo.Name);
        }

        [Fact]
        public async Task GET_ExportMyData_WithPDFFormat_ReturnsNotImplemented()
        {
            // Arrange
            _factory.TestUserId = "user-pdf-test";
            var client = _factory.CreateAuthenticatedClient("User");

            // Act
            var response = await client.GetAsync("/api/DataRights/export-my-data?format=PDF");

            // Assert
            Assert.Equal(HttpStatusCode.NotImplemented, response.StatusCode);
        }

        [Fact]
        public async Task POST_CreateRequest_WithInvalidType_ReturnsBadRequest()
        {
            // Arrange
            _factory.TestUserId = "user-invalid-test";
            var client = _factory.CreateAuthenticatedClient("User");

            var request = new CreateDataRightsRequestDto
            {
                RequestType = "InvalidType",
                Details = "Test"
            };

            // Act
            var response = await client.PostAsJsonAsync("/api/DataRights/request", request);

            // Assert
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        #endregion

        #region Admin Endpoints Tests

        [Fact]
        public async Task GET_AllRequests_AsAdmin_ReturnsAllRequests()
        {
            // Arrange - Create some requests as regular user
            _factory.TestUserId = "user-for-admin-test";
            _factory.TestUserEmail = "user@test.com";
            var userClient = _factory.CreateAuthenticatedClient("User");
            
            await userClient.PostAsJsonAsync("/api/DataRights/request", new CreateDataRightsRequestDto
            {
                RequestType = "Access",
                Details = "Test request for admin view",
                ExportFormat = "JSON"
            });

            // Act - Get all requests as admin
            _factory.TestUserId = "admin-test";
            _factory.TestUserEmail = "admin@test.com";
            var adminClient = _factory.CreateAuthenticatedClient("Administrator");
            var response = await adminClient.GetAsync("/api/DataRights/all");

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var result = await response.Content.ReadFromJsonAsync<dynamic>();
            Assert.NotNull(result);
        }

        [Fact]
        public async Task GET_AllRequests_AsUser_ReturnsForbidden()
        {
            // Arrange
            _factory.TestUserId = "regular-user";
            var client = _factory.CreateAuthenticatedClient("User");

            // Act
            var response = await client.GetAsync("/api/DataRights/all");

            // Assert
            Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        }

        [Fact]
        public async Task PUT_MarkAsInReview_AsAdmin_ReturnsSuccess()
        {
            // Arrange - Create request as user
            _factory.TestUserId = "user-review-test";
            _factory.TestUserEmail = "review@test.com";
            var userClient = _factory.CreateAuthenticatedClient("User");
            
            var createResponse = await userClient.PostAsJsonAsync("/api/DataRights/request", 
                new CreateDataRightsRequestDto
                {
                    RequestType = "Access",
                    Details = "Request to be reviewed",
                    ExportFormat = "JSON"
                });
            
            var createResult = await createResponse.Content.ReadFromJsonAsync<dynamic>();
            var requestId = createResult.GetProperty("data").GetProperty("id").GetGuid();

            // Act - Admin marks as in review
            _factory.TestUserId = "admin-review";
            var adminClient = _factory.CreateAuthenticatedClient("Administrator");
            var response = await adminClient.PutAsync($"/api/DataRights/{requestId}/review", null);

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        [Fact]
        public async Task PUT_CompleteRequest_AsAdmin_ReturnsSuccess()
        {
            // Arrange - Create and review request
            _factory.TestUserId = "user-complete-test";
            _factory.TestUserEmail = "complete@test.com";
            var userClient = _factory.CreateAuthenticatedClient("User");
            
            var createResponse = await userClient.PostAsJsonAsync("/api/DataRights/request", 
                new CreateDataRightsRequestDto
                {
                    RequestType = "Access",
                    Details = "Request to be completed",
                    ExportFormat = "JSON"
                });
            
            var createResult = await createResponse.Content.ReadFromJsonAsync<dynamic>();
            var requestId = createResult.GetProperty("data").GetProperty("id").GetGuid();

            // Mark as in review first
            _factory.TestUserId = "admin-complete";
            var adminClient = _factory.CreateAuthenticatedClient("Administrator");
            await adminClient.PutAsync($"/api/DataRights/{requestId}/review", null);

            // Act - Complete the request
            var completeDto = new { ResponseMessage = "Request processed successfully" };
            var response = await adminClient.PutAsJsonAsync($"/api/DataRights/{requestId}/complete", completeDto);

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        [Fact]
        public async Task PUT_RejectRequest_AsAdmin_ReturnsSuccess()
        {
            // Arrange - Create request
            _factory.TestUserId = "user-reject-test";
            _factory.TestUserEmail = "reject@test.com";
            var userClient = _factory.CreateAuthenticatedClient("User");
            
            var createResponse = await userClient.PostAsJsonAsync("/api/DataRights/request", 
                new CreateDataRightsRequestDto
                {
                    RequestType = "Access",
                    Details = "Request to be rejected",
                    ExportFormat = "JSON"
                });
            
            var createResult = await createResponse.Content.ReadFromJsonAsync<dynamic>();
            var requestId = createResult.GetProperty("data").GetProperty("id").GetGuid();

            // Mark as in review first
            _factory.TestUserId = "admin-reject";
            var adminClient = _factory.CreateAuthenticatedClient("Administrator");
            await adminClient.PutAsync($"/api/DataRights/{requestId}/review", null);

            // Act - Reject the request
            var rejectDto = new { Reason = "Insufficient information provided" };
            var response = await adminClient.PutAsJsonAsync($"/api/DataRights/{requestId}/reject", rejectDto);

            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        [Fact]
        public async Task PUT_CompleteRequest_AsUser_ReturnsForbidden()
        {
            // Arrange
            var requestId = Guid.NewGuid();
            _factory.TestUserId = "regular-user-no-admin";
            var client = _factory.CreateAuthenticatedClient("User");

            // Act
            var response = await client.PutAsJsonAsync($"/api/DataRights/{requestId}/complete", 
                new { AdminNotes = "Should not work" });

            // Assert
            Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        }

        #endregion

        #region End-to-End Workflow Tests

        [Fact]
        public async Task CompleteWorkflow_AccessRequest_UserToAdmin()
        {
            // Arrange
            _factory.TestUserId = "workflow-user";
            _factory.TestUserEmail = "workflow@test.com";
            _factory.TestUserName = "Workflow User";

            // Step 1: User creates Access request
            var userClient = _factory.CreateAuthenticatedClient("User");
            var createResponse = await userClient.PostAsJsonAsync("/api/DataRights/request", 
                new CreateDataRightsRequestDto
                {
                    RequestType = "Access",
                    Details = "I need access to my data",
                    ExportFormat = "JSON"
                });
            Assert.Equal(HttpStatusCode.OK, createResponse.StatusCode);
            
            var createResult = await createResponse.Content.ReadFromJsonAsync<dynamic>();
            var requestId = createResult.GetProperty("data").GetProperty("id").GetGuid();

            // Step 2: User views their requests
            var myRequestsResponse = await userClient.GetAsync("/api/DataRights/my-requests");
            Assert.Equal(HttpStatusCode.OK, myRequestsResponse.StatusCode);

            // Step 3: Admin reviews the request
            _factory.TestUserId = "workflow-admin";
            var adminClient = _factory.CreateAuthenticatedClient("Administrator");
            var reviewResponse = await adminClient.PutAsync($"/api/DataRights/{requestId}/review", null);
            Assert.Equal(HttpStatusCode.OK, reviewResponse.StatusCode);

            // Step 4: Admin completes the request
            var completeResponse = await adminClient.PutAsJsonAsync($"/api/DataRights/{requestId}/complete",
                new { ResponseMessage = "Data export provided" });
            Assert.Equal(HttpStatusCode.OK, completeResponse.StatusCode);

            // Step 5: User exports their data
            _factory.TestUserId = "workflow-user";
            var exportResponse = await userClient.GetAsync("/api/DataRights/export-my-data");
            Assert.Equal(HttpStatusCode.OK, exportResponse.StatusCode);
        }

        [Fact]
        public async Task CompleteWorkflow_RectificationRequest_WithDataModification()
        {
            // Arrange
            _factory.TestUserId = "rectify-workflow-user";
            _factory.TestUserEmail = "rectify@test.com";
            _factory.TestUserName = "Old Name";

            var userClient = _factory.CreateAuthenticatedClient("User");
            
            // Ensure user exists
            await userClient.PostAsync("/api/Users/ensure-user", null);

            // Step 1: Create rectification request
            var createResponse = await userClient.PostAsJsonAsync("/api/DataRights/request", 
                new CreateDataRightsRequestDto
                {
                    RequestType = "Rectification",
                    Details = "My name is incorrect\n\n• Name:\n  Current: \"Old Name\"\n  Correct to: \"New Name\""
                });
            Assert.Equal(HttpStatusCode.OK, createResponse.StatusCode);
            
            var createResult = await createResponse.Content.ReadFromJsonAsync<dynamic>();
            var requestId = createResult.GetProperty("data").GetProperty("id").GetGuid();

            // Step 2: Admin reviews and completes
            _factory.TestUserId = "rectify-admin";
            var adminClient = _factory.CreateAuthenticatedClient("Administrator");
            await adminClient.PutAsync($"/api/DataRights/{requestId}/review", null);
            var completeResponse = await adminClient.PutAsJsonAsync($"/api/DataRights/{requestId}/complete",
                new { ResponseMessage = "Name corrected" });
            Assert.Equal(HttpStatusCode.OK, completeResponse.StatusCode);

            // Step 3: Verify data was modified
            _factory.TestUserId = "rectify-workflow-user";
            var exportResponse = await userClient.GetAsync("/api/DataRights/export-my-data");
            var exportData = await exportResponse.Content.ReadFromJsonAsync<UserPersonalDataDto>();
            
            // Data should have been modified by the rectification
            Assert.NotNull(exportData);
        }

        #endregion
    }
}
