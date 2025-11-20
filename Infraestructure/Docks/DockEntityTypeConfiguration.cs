using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Docks;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Docks
{
    internal class DockEntityTypeConfiguration : IEntityTypeConfiguration<Dock>
    {
        public void Configure(EntityTypeBuilder<Dock> builder)
        {
            builder.ToTable("Docks", SchemaNames.PortManagement);

            builder.HasKey(o => o.Id);

            builder.Property(o => o.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new DockId(guid));

            builder.Property(o => o.DockName)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(o => o.DockLocation)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(o => o.Length)
                .IsRequired();

            builder.Property(o => o.Depth)
                .IsRequired();

            builder.Property(o => o.MaxDraft)
                .IsRequired();

            // Add unique constraint for DockName
            builder.HasIndex(o => o.DockName)
                .IsUnique();

            // Relationship : Docks MANY-TO-MANY StorageAreas
            builder.HasMany(d => d.StorageAreas)
                .WithMany()
                .UsingEntity("DockStorageAreas");

            // Relationship : Docks ONE-TO-MANY Resources (fixed resources)
            builder.HasMany(d => d.FixedResources)
                .WithOne(r => r.AssignedDock)
                .HasForeignKey("AssignedDockId")
                .IsRequired(false)
                .OnDelete(DeleteBehavior.SetNull);

            // Relationship : Docks MANY-TO-MANY VesselTypes
            builder.HasMany(d => d.VesselTypes)
                .WithMany()
                .UsingEntity("DockVesselTypes"); 

            // Relationship : Docks ONE-TO-MANY VesselVisits
            builder.HasMany(d => d.VesselVisits)
                .WithOne(vv => vv.Dock)
                .HasForeignKey(vv => vv.DockId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}