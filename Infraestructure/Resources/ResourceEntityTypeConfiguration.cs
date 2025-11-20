using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Vessels.VesselVisits;
using System.Collections.Generic; 

namespace PortManagement.Infrastructure.Resources
{
    internal class ResourceEntityTypeConfiguration : IEntityTypeConfiguration<Resource>
    {
        public void Configure(EntityTypeBuilder<Resource> builder)
        {
            builder.ToTable("Resources", SchemaNames.PortManagement);

            builder.HasKey(r => r.Id);

            // Configure navigation relationship to dock with proper type conversion
            builder.HasOne(r => r.AssignedDock)
                .WithMany(d => d.FixedResources)
                .HasForeignKey("AssignedDockId")
                .IsRequired(false)  
                .OnDelete(DeleteBehavior.SetNull);

            // Explicitly ignore any automatic DockId property that EF might try to create
            builder.Ignore("DockId");

            // Primary Key: GUID
            builder.Property(r => r.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new ResourceId(value))
                .IsRequired();

            // Code: Unique business identifier (separate from ID)
            builder.OwnsOne(r => r.Code, code =>
            {
                code.Property(c => c.Value)
                    .HasColumnName("Code")
                    .IsRequired()
                    .HasMaxLength(20);
                    
                code.HasIndex(c => c.Value)
                    .IsUnique();
            });

            // Resource Description
            builder.OwnsOne(r => r.Description, desc =>
            {
                desc.Property(d => d.Value)
                    .HasColumnName("Description")
                    .IsRequired()
                    .HasMaxLength(500);
            });

            // Resource Type
            builder.OwnsOne(r => r.Type, type =>
            {
                type.Property(t => t.IsMovable)
                    .HasColumnName("IsMovable")
                    .IsRequired();

                type.Property(t => t.MovableType)
                    .HasColumnName("MovableType")
                    .HasConversion<string>();

                type.Property(t => t.StaticType)
                    .HasColumnName("StaticType")
                    .HasConversion<string>();
            });

            // Resource Capacity
            builder.OwnsOne(r => r.Capacity, capacity =>
            {
                capacity.Property(c => c.CraneContainersPerHour)
                    .HasColumnName("CraneContainersPerHour")
                    .IsRequired(false);  // Optional: only for cranes

                capacity.Property(c => c.TruckContainersPerTrip)
                    .HasColumnName("TruckContainersPerTrip")
                    .IsRequired(false);  // Optional: only for trucks

                capacity.Property(c => c.TruckAverageSpeedPerHour)
                    .HasColumnName("TruckAverageSpeedPerHour")
                    .IsRequired(false);  // Optional: only for trucks
            });

            builder.Navigation(r => r.Capacity).IsRequired();

            // Setup Time
            builder.OwnsOne(r => r.SetupTime, setupTime =>
            {
                setupTime.Property(st => st.Seconds)
                    .HasColumnName("SetupTimeSeconds")
                    .IsRequired();
            });

            // Resource Status
            builder.Property(r => r.Status)
                .IsRequired()
                .HasConversion<string>();

            // Required Qualifications - stored as shadow property 
            // This works with InMemory DB by storing the collection as a serialized string
            builder.Property<string>("_requiredQualificationsCodes")
                .HasColumnName("RequiredQualificationsCodes")
                .IsRequired(false);

            // Relationship : Resource MANY-TO-MANY VesselVisits
            builder.HasMany(r => r.VesselVisits)
                .WithMany(vv => vv.Resources)
                .UsingEntity("VesselVisitResources",
                    j => j
                        .HasOne(typeof(VesselVisit))
                        .WithMany()
                        .HasForeignKey("VesselVisitId")
                        .HasPrincipalKey(nameof(VesselVisit.Id)),
                    j => j
                        .HasOne(typeof(Resource))
                        .WithMany()
                        .HasForeignKey("ResourceId")  
                        .HasPrincipalKey(nameof(Resource.Id)));
        }
    }
}
