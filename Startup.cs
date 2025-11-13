using System;
using System.Threading.Tasks;
using System.Security.Claims;

using Newtonsoft.Json;
using Newtonsoft.Json.Converters;
using Newtonsoft.Json.Serialization;

using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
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

            if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Testing")
            {
                // In-Memory Database Configuration for Testing
                services.AddDbContext<PortManagementDbContext>(opt =>
                    opt.UseInMemoryDatabase("PortManagementDB_Testing")
                    .ReplaceService<IValueConverterSelector, StronglyEntityIdValueConverterSelector>());
            }
            else
            {
                // SQL Server Configuration
                var connectionString = Configuration.GetConnectionString("DefaultConnection");

                Console.WriteLine($"Using connection: {connectionString}");

                services.AddDbContext<PortManagementDbContext>(options =>
                    options.UseSqlServer(connectionString, sqlOptions =>
                    {
                        sqlOptions.EnableRetryOnFailure(
                            maxRetryCount: 5,
                            maxRetryDelay: TimeSpan.FromSeconds(30),
                            errorNumbersToAdd: null);
                        sqlOptions.CommandTimeout(300); // 5 minutos
                    }));
            }

            ConfigureMyServices(services);

            // Add Authentication with JWT Bearer (Auth0)
            var auth0Domain = Configuration["Authentication:Auth0:Domain"];
            var auth0Audience = Configuration["Authentication:Auth0:Audience"];

            services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.Authority = $"https://{auth0Domain}/";
                    options.Audience = auth0Audience;
                    options.RequireHttpsMetadata = bool.Parse(Configuration["Authentication:Auth0:RequireHttpsMetadata"] ?? "true");

                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.Zero,
                        NameClaimType = "name",
                        RoleClaimType = "https://port-management/roles" // Auth0 custom namespace for roles
                    };

                    options.Events = new JwtBearerEvents
                    {
                        OnTokenValidated = context =>
                        {
                            var claimsIdentity = context.Principal.Identity as ClaimsIdentity;
                            if (claimsIdentity != null)
                            {
                                // Extract Auth0 roles from custom claim and add as standard Role claims
                                var rolesClaim = claimsIdentity.FindFirst("https://port-management/roles");
                                if (rolesClaim != null && !string.IsNullOrEmpty(rolesClaim.Value))
                                {
                                    try
                                    {
                                        var rolesArray = System.Text.Json.JsonSerializer.Deserialize<string[]>(rolesClaim.Value);
                                        if (rolesArray != null)
                                        {
                                            foreach (var role in rolesArray)
                                            {
                                                if (!string.IsNullOrEmpty(role))
                                                {
                                                    claimsIdentity.AddClaim(new Claim(ClaimTypes.Role, role));
                                                    Console.WriteLine($"✅ Added role claim: {role}");
                                                }
                                            }
                                        }
                                    }
                                    catch (Exception ex)
                                    {
                                        Console.WriteLine($"❌ Error parsing Auth0 roles: {ex.Message}");
                                    }
                                }

                                // Permissions can also be added if needed
                                var permissionsClaim = claimsIdentity.FindFirst("permissions");
                                if (permissionsClaim != null)
                                {
                                    Console.WriteLine($"🔐 Permissions: {permissionsClaim.Value}");
                                }

                                // DEBUG: Log all claims
                                Console.WriteLine($"✅ Token validated for user: {claimsIdentity.Name ?? "Unknown"}");
                                Console.WriteLine($"👤 All claims:");
                                foreach (var claim in claimsIdentity.Claims)
                                {
                                    Console.WriteLine($"   - {claim.Type}: {claim.Value}");
                                }
                            }

                            return Task.CompletedTask;
                        },
                        OnAuthenticationFailed = context =>
                        {
                            Console.WriteLine($"❌ Authentication failed: {context.Exception.Message}");
                            return Task.CompletedTask;
                        },
                        OnChallenge = context =>
                        {
                            Console.WriteLine($"🚨 JWT Challenge: {context.Error} - {context.ErrorDescription}");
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

            services.AddTransient<Bootstrap>();
        }
    }
}
