using Microsoft.EntityFrameworkCore;
using OEM.Domain.OperationPlans;
using OEM.Domain.VesselVisitExecutions;
using OEM.Domain.Incidents;
using OEM.Domain.ComplementaryTasks;
using OEM.Infrastructure.OperationPlans;
using OEM.Infrastructure.VesselVisitExecutions;
using OEM.Infrastructure.Incidents;
using OEM.Infrastructure.ComplementaryTasks;

namespace OEM.Infrastructure
{
    public class OemDbContext : DbContext
    {
        public DbSet<OperationPlan> OperationPlans { get; set; }
        public DbSet<VesselVisitExecution> VesselVisitExecutions { get; set; }
        public DbSet<Incident> Incidents { get; set; }
        public DbSet<ComplementaryTask> ComplementaryTasks { get; set; }

        public OemDbContext(DbContextOptions<OemDbContext> options) : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Set default schema
            modelBuilder.HasDefaultSchema("oem");

            // Apply entity configurations
            modelBuilder.ApplyConfiguration(new OperationPlanEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselVisitExecutionEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new IncidentEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ComplementaryTaskEntityTypeConfiguration());
        }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            base.OnConfiguring(optionsBuilder);
            
            // Configure migrations history table to use the 'oem' schema
            optionsBuilder.UseNpgsql(options => 
                options.MigrationsHistoryTable("__EFMigrationsHistory", "oem"));
        }
    }
}
