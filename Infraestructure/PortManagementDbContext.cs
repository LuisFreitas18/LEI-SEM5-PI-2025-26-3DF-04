using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Users;
using PortManagement.Domain.ComplementaryTasks;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Domain.DataRights;

using PortManagement.Infrastructure.Vessels.VesselTypes;
using PortManagement.Infrastructure.Vessels.VesselRecords;
using PortManagement.Infrastructure.Docks;
using PortManagement.Infrastructure.StorageAreas;
using PortManagement.Infrastructure.Qualifications;
using PortManagement.Infrastructure.ShippingAgents;
using PortManagement.Infrastructure.ShippingAgents.Representatives;
using PortManagement.Infrastructure.StaffMembers;
using PortManagement.Infrastructure.Resources;
using PortManagement.Infrastructure.Vessels.VesselVisits;
using PortManagement.Infrastructure.Users;
using PortManagement.Infrastructure.ComplementaryTasks;
using PortManagement.Infraestructure.PrivacyPolicies;
using PortManagement.Infraestructure.DataRights;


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

        public DbSet<Resource> Resources { get; set; }

        public DbSet<VesselVisit> VesselVisits { get; set; }

        public DbSet<User> Users { get; set; }

        public DbSet<ComplementaryTask> ComplementaryTasks { get; set; }

        public DbSet<PrivacyPolicy> PrivacyPolicies { get; set; }
        

        public DbSet<DataRightsRequest> DataRightsRequests { get; set; }
        public DbSet<UserPolicyAcceptance> UserPolicyAcceptances { get; set; }

        public PortManagementDbContext(DbContextOptions options) : base(options)
        {
        }
        

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            //Rever depois !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
            modelBuilder.Entity<VesselType>().Ignore(vt => vt.Docks);
            modelBuilder.Entity<Dock>().Ignore(d => d.VesselTypes);

            // Explicit ignore de Value Objects
            modelBuilder.Ignore<QualificationCode>();
            modelBuilder.Ignore<ResourceCode>();
            modelBuilder.Ignore<ResourceDescription>();
            modelBuilder.Ignore<ResourceCapacity>();
            modelBuilder.Ignore<SetupTime>();
            modelBuilder.Ignore<ResourceType>();
           
            modelBuilder.Ignore<VesselTypeId>();
            modelBuilder.Ignore<VesselId>();
            modelBuilder.Ignore<UserId>();
            modelBuilder.Ignore<DataRightsRequestId>();
            modelBuilder.Ignore<PrivacyPolicyId>();
            modelBuilder.Ignore<UserPolicyAcceptanceId>();
            

            modelBuilder.ApplyConfiguration(new VesselTypeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new StorageAreaEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentOrganizationEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentRepresentativeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new QualificationEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new StaffMemberEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ResourceEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ComplementaryTaskEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselVisitEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new UserEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new PrivacyPolicyEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DataRightsRequestEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new UserPolicyAcceptanceEntityTypeConfiguration());
        }
    }
}
