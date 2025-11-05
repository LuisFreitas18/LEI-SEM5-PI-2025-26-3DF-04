using Newtonsoft.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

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
using PortManagement.Infrastructure.ShippingAgents.Representatives;
using PortManagement.Infrastructure.ShippingAgents;
using PortManagement.Infrastructure.Vessels.VesselVisits;
using System;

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

            // Add CORS
            services.AddCors(options =>
            {
                options.AddPolicy("AllowReactApp",
                    builder =>
                    {
                        builder.WithOrigins("http://localhost:3000")
                               .AllowAnyMethod()
                               .AllowAnyHeader()
                               .AllowCredentials();
                    });
            });

            services.AddControllers().AddNewtonsoftJson(options =>
            {
                options.SerializerSettings.ReferenceLoopHandling = ReferenceLoopHandling.Ignore;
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
