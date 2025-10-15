using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.StaffMembers;
using PortManagement.Infrastructure.Vessels.VesselTypes;
using PortManagement.Infrastructure.Vessels.VesselRecords;
using PortManagement.Infrastructure.Docks;
using PortManagement.Infrastructure.StorageAreas;
using PortManagement.Infrastructure.Qualifications;
using PortManagement.Infrastructure.ShippingAgents;
using PortManagement.Infrastructure.ShippingAgents.Representatives;
using PortManagement.Infrastructure.StaffMembers;


namespace PortManagement.Infrastructure
{
    public class PortManagementDbContext : DbContext
    {
        public DbSet<VesselType> VesselTypes { get; set; }
        public DbSet<Vessel> Vessels { get; set; }
        public DbSet<Dock> Docks { get; set; }
        public DbSet<StorageArea> StorageAreas { get; set; }

        public DbSet<Qualification> Qualifications { get; set; }
        
        public DbSet<ShippingAgentOrganization> ShippingAgentOrganizations { get; set; }
        
        public DbSet<ShippingAgentRepresentative> ShippingAgentRepresentatives { get; set; }
        
        public DbSet<StaffMember> StaffMembers { get; set; }
        
        public PortManagementDbContext(DbContextOptions options) : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new VesselTypeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new StorageAreaEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentOrganizationEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentRepresentativeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new QualificationEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new StaffMemberEntityTypeConfiguration());
        }
    }
}