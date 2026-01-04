using System;
using System.Linq;
using System.Net.Http;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using PortManagement.Infrastructure;
using PortManagement;

namespace Tests.SystemTests
{
    /// <summary>
    /// Custom WebApplicationFactory for system tests that bypasses Auth0
    /// and uses mock authentication for testing
    /// </summary>
    public class CustomWebApplicationFactory : WebApplicationFactory<Startup>
    {
        public string TestUserId { get; set; } = "test-user-id-123";
        public string TestUserEmail { get; set; } = "testuser@portmanagement.com";
        public string TestUserName { get; set; } = "Test User";
        public string TestUserRole { get; set; } = "User";

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            // Set Testing environment so Startup.cs uses InMemory database
            builder.UseEnvironment("Testing");
            
            builder.ConfigureTestServices(services =>
            {
                // Register factory for TestAuthHandler to access
                services.AddSingleton(this);

                // Remove real authentication
                services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = "TestScheme";
                    options.DefaultChallengeScheme = "TestScheme";
                })
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("TestScheme", options => { });

                services.AddAuthorization();
            });
        }

        public HttpClient CreateAuthenticatedClient(string role = "User")
        {
            TestUserRole = role;
            return CreateClient();
        }

        // Test Authentication Handler
        private class TestAuthHandler : AuthenticationHandler<AuthenticationSchemeOptions>
        {
            private readonly CustomWebApplicationFactory _factory;

            public TestAuthHandler(
                IOptionsMonitor<AuthenticationSchemeOptions> options,
                ILoggerFactory logger,
                UrlEncoder encoder,
                ISystemClock clock,
                CustomWebApplicationFactory factory)
                : base(options, logger, encoder, clock)
            {
                _factory = factory;
            }

            protected override Task<AuthenticateResult> HandleAuthenticateAsync()
            {
                var claims = new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, _factory.TestUserId),
                    new Claim("sub", _factory.TestUserId),
                    new Claim(ClaimTypes.Email, _factory.TestUserEmail),
                    new Claim("email", _factory.TestUserEmail),
                    new Claim("https://port-management/email", _factory.TestUserEmail),
                    new Claim(ClaimTypes.Name, _factory.TestUserName),
                    new Claim("name", _factory.TestUserName),
                    new Claim(ClaimTypes.Role, _factory.TestUserRole),
                    new Claim("https://port-management/roles", _factory.TestUserRole)
                };

                var identity = new ClaimsIdentity(claims, "TestScheme");
                var principal = new ClaimsPrincipal(identity);
                var ticket = new AuthenticationTicket(principal, "TestScheme");

                return Task.FromResult(AuthenticateResult.Success(ticket));
            }
        }
    }
}
