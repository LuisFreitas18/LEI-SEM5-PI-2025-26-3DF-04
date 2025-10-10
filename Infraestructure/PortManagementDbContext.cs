using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Docks;

using PortManagement.Infrastructure.Vessels.VesselTypes;
using PortManagement.Infrastructure.Docks;


namespace PortManagement.Infrastructure
{
    public class PortManagementDbContext : DbContext
    {
        public DbSet<VesselType> VesselTypes { get; set; }
        public DbSet<Dock> Docks { get; set; }

        public PortManagementDbContext(DbContextOptions options) : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new VesselTypeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
        }
    }
}