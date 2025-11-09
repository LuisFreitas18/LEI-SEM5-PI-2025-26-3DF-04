using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Docks;
using System.Collections.Generic; 

namespace PortManagement.Infrastructure.Resources
{
    internal class ResourceEntityTypeConfiguration : IEntityTypeConfiguration<Resource>
    {
        public void Configure(EntityTypeBuilder<Resource> builder)
        {
            builder.ToTable("Resources", SchemaNames.PortManagement);

            builder.HasKey(r => r.Id);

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

            // Navigation: Resource MANY-TO-ONE Dock (0..1 relationship)
            // A resource can be assigned to zero or one dock (only for static resources like STS cranes)
            builder.HasOne(r => r.AssignedDock)
                .WithMany(d => d.FixedResources)
                .HasForeignKey("AssignedDockId")
                .IsRequired(false)  // Optional relationship (mobile resources have no dock)
                .OnDelete(DeleteBehavior.SetNull);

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

            builder.HasMany<Qualification>()
            .WithMany()
            .UsingEntity<Dictionary<string, object>>(
                "ResourceQualifications",
                j => j.HasOne<Qualification>()
                    .WithMany()
                    .HasForeignKey("QualificationCode")
                    .OnDelete(DeleteBehavior.Cascade),
                j => j.HasOne<Resource>()
                    .WithMany()
                    .HasForeignKey("ResourceId")
                    .OnDelete(DeleteBehavior.Cascade),
                j =>
                {
                    j.HasKey("ResourceId", "QualificationCode");
                    j.ToTable("ResourceQualifications");
                }
            );

            // Relationship : Resource MANY-TO-MANY VesselVisits
            builder.HasMany(r => r.VesselVisits)
                .WithMany(vv => vv.Resources)
                .UsingEntity("VesselVisitResources");
        }
    }
}
