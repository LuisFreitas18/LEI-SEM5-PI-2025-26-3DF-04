using System;
using System.Linq;
using System.Threading.Tasks;
using System.Security.Claims;

using Newtonsoft.Json;
using Newtonsoft.Json.Converters;
using Newtonsoft.Json.Serialization;

using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Microsoft.IdentityModel.Tokens;

using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Resources;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Users;
using PortManagement.Domain.ComplementaryTasks;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Domain.DataRights;

using PortManagement.Infrastructure;
using PortManagement.Infrastructure.Shared;
using PortManagement.Infrastructure.Vessels.VesselTypes;
using PortManagement.Infrastructure.Vessels.VesselRecords;
using PortManagement.Infrastructure.Docks;
using PortManagement.Infrastructure.StorageAreas;
using PortManagement.Infrastructure.Qualifications;
using PortManagement.Infrastructure.StaffMembers;
using PortManagement.Infrastructure.Resources;
using PortManagement.Infrastructure.ShippingAgents;
using PortManagement.Infrastructure.Vessels.VesselVisits;
using PortManagement.Infrastructure.Users;
using PortManagement.Infrastructure.ComplementaryTasks;
using PortManagement.Infraestructure.PrivacyPolicies;
using PortManagement.Infraestructure.DataRights;

namespace PortManagement
{
    public class Startup
    {
        public Startup(IConfiguration configuration)
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        // This method gets called by the runtime. Use this method to add services to the container.
        public void ConfigureServices(IServiceCollection services)
        {
            // Configure Forwarded Headers for Nginx Reverse Proxy
            services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
                options.KnownNetworks.Clear();
                options.KnownProxies.Clear();
            });

            if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Testing")
            {
                // In-Memory Database Configuration for Testing
                services.AddDbContext<PortManagementDbContext>(opt =>
                    opt.UseInMemoryDatabase("PortManagementDB_Testing")
                    .ReplaceService<IValueConverterSelector, StronglyEntityIdValueConverterSelector>());
            }
            else
            {
                // PostgreSQL Configuration
                var connectionString = Configuration.GetConnectionString("DefaultConnection");

                Console.WriteLine($"Using connection: {connectionString}");

                services.AddDbContext<PortManagementDbContext>(options =>
                    options.UseNpgsql(connectionString, npgsqlOptions =>
                    {
                        npgsqlOptions.EnableRetryOnFailure(
                            maxRetryCount: 5,
                            maxRetryDelay: TimeSpan.FromSeconds(30),
                            errorCodesToAdd: null);
                        npgsqlOptions.CommandTimeout(300); // 5 minutos
                    }));
            }

            ConfigureMyServices(services);

            // Add Authentication with JWT Bearer (Auth0)
            var auth0Domain = Configuration["Authentication:Auth0:Domain"];
            var auth0Audience = Configuration["Authentication:Auth0:Audience"];

            Console.WriteLine($"?? Configuring Auth0: Domain={auth0Domain}, Audience={auth0Audience}");

            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            }).AddJwtBearer(options =>
            {
                options.Authority = $"https://{auth0Domain}/";
                options.Audience = auth0Audience;
                options.RequireHttpsMetadata = bool.Parse(Configuration["Authentication:Auth0:RequireHttpsMetadata"] ?? "true");

                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = false, // WORKAROUND: Allow ID tokens (they don't have audience claim)
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ClockSkew = TimeSpan.FromMinutes(5),
                    NameClaimType = "name",
                    RoleClaimType = "https://port-management/roles", // Auth0 custom namespace for roles
                    ValidIssuers = new[] { $"https://{auth0Domain}/" },
                    // Allow both ID tokens (azp claim) and Access tokens (aud claim)
                    AudienceValidator = (audiences, securityToken, validationParameters) =>
                    {
                        // If it has the correct audience, accept it
                        if (audiences != null && audiences.Any(a => a == auth0Audience))
                        {
                            return true;
                        }
                        
                        // If it's an ID token (has azp claim), also accept it as workaround
                        var jwt = securityToken as Microsoft.IdentityModel.JsonWebTokens.JsonWebToken;
                        if (jwt != null && jwt.TryGetPayloadValue("azp", out object azpValue))
                        {
                            Console.WriteLine($"?? WORKAROUND: Accepting ID token (azp: {azpValue})");
                            return true;
                        }
                        
                        return false;
                    }
                };

                    options.Events = new JwtBearerEvents
                    {
                        OnTokenValidated = async context =>
                        {
                            var claimsIdentity = context.Principal.Identity as ClaimsIdentity;
                            if (claimsIdentity != null)
                            {
                                var externalUserId = claimsIdentity.FindFirst("sub")?.Value;
                                var roleClaimType = options.TokenValidationParameters.RoleClaimType ?? ClaimTypes.Role;
                                var isActivationEndpoint = context.Request.Path.HasValue &&
                                    context.Request.Path.Value.StartsWith("/api/users/activate", StringComparison.OrdinalIgnoreCase);

                                var userRepo = context.HttpContext.RequestServices.GetService<IUserRepository>();
                                if (userRepo != null && !string.IsNullOrWhiteSpace(externalUserId))
                                {
                                    var internalUser = await userRepo.GetByExternalUserIdAsync(externalUserId);

                                    if (internalUser == null)
                                    {
                                        Console.WriteLine($"?? IAM user '{externalUserId}' not registered internally. Using IAM claims only.");
                                    }
                                    else
                                    {
                                        if (internalUser.Status != UserStatus.Active && !isActivationEndpoint)
                                        {
                                            Console.WriteLine($"?? User '{externalUserId}' is {internalUser.Status} - rejecting access.");
                                            context.Fail("User is not activated.");
                                            return;
                                        }

                                        // Replace token roles with internal roles so authorization depends on our DB
                                        var existingRoleClaims = claimsIdentity.FindAll(roleClaimType).ToList();
                                        foreach (var claim in existingRoleClaims)
                                        {
                                            claimsIdentity.RemoveClaim(claim);
                                        }

                                        foreach (var role in internalUser.Roles ?? Enumerable.Empty<UserRole>())
                                        {
                                            claimsIdentity.AddClaim(new Claim(roleClaimType, role.ToString()));
                                            if (roleClaimType != ClaimTypes.Role)
                                            {
                                                claimsIdentity.AddClaim(new Claim(ClaimTypes.Role, role.ToString()));
                                            }
                                            Console.WriteLine($"? Applied internal role claim: {role}");
                                        }
                                    }
                                }

                                // Permissions can also be added if needed
                                var permissionsClaim = claimsIdentity.FindFirst("permissions");
                                if (permissionsClaim != null)
                                {
                                    Console.WriteLine($"?? Permissions: {permissionsClaim.Value}");
                                }

                                // DEBUG: Log all claims
                                Console.WriteLine($"? Token validated for user: {claimsIdentity.Name ?? "Unknown"}");
                                Console.WriteLine($"?? All claims:");
                                foreach (var claim in claimsIdentity.Claims)
                                {
                                    Console.WriteLine($"   - {claim.Type}: {claim.Value}");
                                }
                            }
                        },
                        OnAuthenticationFailed = context =>
                        {
                            Console.WriteLine($"? Authentication failed: {context.Exception.GetType().Name}");
                            Console.WriteLine($"   Message: {context.Exception.Message}");
                            if (context.Exception.InnerException != null)
                            {
                                Console.WriteLine($"   Inner: {context.Exception.InnerException.Message}");
                            }
                            
                            // If it's a decryption error, the token might be encrypted (JWE instead of JWS)
                            if (context.Exception.Message.Contains("Decryption failed") || 
                                context.Exception.Message.Contains("IDX10609"))
                            {
                                Console.WriteLine($"??  TOKEN ENCRYPTION ISSUE: Auth0 is sending encrypted tokens (JWE).");
                                Console.WriteLine($"??  Solution: Disable 'OIDC Conformant' or configure token encryption in Auth0 API settings.");
                            }
                            
                            return Task.CompletedTask;
                        },
                        OnChallenge = context =>
                        {
                            Console.WriteLine($"?? JWT Challenge: {context.Error} - {context.ErrorDescription}");
                            if (!string.IsNullOrEmpty(context.ErrorDescription))
                            {
                                Console.WriteLine($"   Description: {context.ErrorDescription}");
                            }
                            return Task.CompletedTask;
                        },
                        OnMessageReceived = context =>
                        {
                            var authHeader = context.Request.Headers["Authorization"].ToString();
                            if (!string.IsNullOrEmpty(authHeader))
                            {
                                var token = authHeader.Replace("Bearer ", "");
                                var parts = token.Split('.');
                                
                                Console.WriteLine($"?? Token received - Parts: {parts.Length}");
                                Console.WriteLine($"   Header preview: {token.Substring(0, Math.Min(50, token.Length))}...");
                                
                                if (parts.Length == 5)
                                {
                                    Console.WriteLine($"??  WARNING: Token has 5 parts (JWE encrypted token detected!)");
                                    Console.WriteLine($"   This means Auth0 is STILL sending encrypted tokens.");
                                    Console.WriteLine($"   Please verify JWE is disabled in Auth0 Dashboard.");
                                }
                                else if (parts.Length == 3)
                                {
                                    Console.WriteLine($"? Token has 3 parts (JWS signed token - CORRECT)");
                                }
                            }
                            return Task.CompletedTask;
                        }
                    };
                });

            // Add Authorization Policies
            services.AddAuthorization(options =>
            {
                options.AddPolicy("RequireAdministrator", policy =>
                    policy.RequireRole("Administrator"));

                options.AddPolicy("RequirePortOperator", policy =>
                    policy.RequireRole("PortOperator", "Administrator"));

                options.AddPolicy("RequireLogisticsOperator", policy =>
                    policy.RequireRole("LogisticsOperator", "Administrator"));

                options.AddPolicy("RequireHRManager", policy =>
                    policy.RequireRole("HRManager", "Administrator"));
            });

            // Add CORS
            var allowedOrigins = Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                ?? new[] { "http://localhost:3000", "http://localhost:5173" };

            services.AddCors(options =>
            {
                options.AddPolicy("AllowReactApp",
                    builder =>
                    {
                        builder.WithOrigins(allowedOrigins)
                               .AllowAnyMethod()
                               .AllowAnyHeader()
                               .AllowCredentials();
                    });
            });

            services.AddControllers().AddNewtonsoftJson(options =>
            {
                options.SerializerSettings.ReferenceLoopHandling = ReferenceLoopHandling.Ignore;
                options.SerializerSettings.Converters.Add(new StringEnumConverter());
                options.SerializerSettings.ContractResolver = new CamelCasePropertyNamesContractResolver();
            });

        }

        // This method gets called by the runtime. Use this method to configure the HTTP request pipeline.
        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {
            // Use Forwarded Headers (MUST be before UseHttpsRedirection)
            app.UseForwardedHeaders();

            if (env.IsDevelopment() || env.IsEnvironment("Testing"))
            {
                app.UseDeveloperExceptionPage();

                var shouldSeed = Environment.GetEnvironmentVariable("SEED_DATABASE");
                Console.WriteLine($"SEED_DATABASE environment variable: '{shouldSeed}'");

                if (shouldSeed == "true" || shouldSeed == "1")
                {
                    Console.WriteLine("Starting database seeding...");
                    using (var scope = app.ApplicationServices.CreateScope())
                    {
                        var bootstrap = scope.ServiceProvider.GetRequiredService<Bootstrap>();
                        try
                        {
                            bootstrap.SeedAsync().Wait();
                            Console.WriteLine("Database seeding completed!");
                        }
                        catch (Exception ex)
                        {
                            Console.WriteLine($"Seeding failed: {ex.Message}");
                        }
                    }
                }
                else
                {
                    Console.WriteLine("Database seeding skipped - SEED_DATABASE not set to true");
                }
            }
            else
            {
                // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
                app.UseHsts();
                app.UseHttpsRedirection();
            }

            app.UseRouting();

            // Enable CORS
            app.UseCors("AllowReactApp");

            // Enable Authentication & Authorization (ORDER MATTERS!)
            app.UseAuthentication();
            app.UseAuthorization();

            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
            });
        }

        public void ConfigureMyServices(IServiceCollection services)
        {
            services.AddTransient<IUnitOfWork, UnitOfWork>();

            services.AddTransient<IVesselTypeRepository, VesselTypeRepository>();
            services.AddTransient<VesselTypeService>();

            services.AddTransient<IVesselRepository, VesselRepository>();
            services.AddTransient<VesselService>();

            services.AddTransient<IDockRepository, DockRepository>();
            services.AddTransient<DockService>();

            services.AddTransient<IStorageAreaRepository, StorageAreaRepository>();
            services.AddTransient<StorageAreaService>();

            services.AddTransient<IQualificationRepository, QualificationRepository>();
            services.AddTransient<QualificationService>();

            services.AddTransient<IShippingAgentOrganizationRepository, ShippingAgentOrganizationRepository>();
            services.AddTransient<ShippingAgentOrganizationService>();
            services.AddTransient<IShippingAgentRepresentativeRepository, ShippingAgentRepresentativeRepository>();
            services.AddTransient<ShippingAgentRepresentativeService>();

            services.AddTransient<IStaffMemberRepository, StaffMemberRepository>();
            services.AddTransient<StaffMemberService>();

            services.AddTransient<IResourceRepository, ResourceRepository>();
            services.AddTransient<ResourceService>();

            services.AddTransient<IVesselVisitRepository, VesselVisitRepository>();
            services.AddTransient<VesselVisitService>();

            services.AddTransient<IComplementaryTaskRepository, ComplementaryTaskRepository>();
            services.AddTransient<ComplementaryTaskService>();

            services.AddTransient<IPrivacyPolicyRepository, PrivacyPolicyRepository>();
            services.AddTransient<IUserPolicyAcceptanceRepository, UserPolicyAcceptanceRepository>();
            services.AddTransient<PrivacyPolicyService>();

            services.AddTransient<IDataRightsRequestRepository, DataRightsRequestRepository>();
            services.AddTransient<DataRightsRequestService>();

            services.Configure<ActivationOptions>(Configuration.GetSection("Activation"));
            services.AddTransient<IUserRepository, UserRepository>();
            services.AddTransient<IActivationEmailSender, ActivationEmailSender>();
            services.AddTransient<UserService>();

            // Register HttpClient for PrologBridge
            services.AddHttpClient<PortManagement.PlanningScheduling.Services.PrologBridge>();

            // Register RebalancingService
            services.AddTransient<PortManagement.PlanningScheduling.Services.RebalancingService>();

            services.AddTransient<Bootstrap>();
        }
    }
}

