using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Docks;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Infrastructure.Vessels.VesselVisits
{
    internal class VesselVisitEntityTypeConfiguration : IEntityTypeConfiguration<VesselVisit>
    {
        public void Configure(EntityTypeBuilder<VesselVisit> builder)
        {
            builder.ToTable("VesselVisits", SchemaNames.PortManagement);

            builder.HasKey(o => o.Id);

            // Use delegate-based conversion instead of the generic converter
            builder.Property(o => o.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new VesselVisitId(guid));

            builder.Property(o => o.VisitId)
                .IsRequired()
                .HasMaxLength(50);

            builder.HasIndex(o => o.VisitId)
                .IsUnique();

            builder.Property(o => o.ETA)
                .IsRequired();

            builder.Property(o => o.ETD)
                .IsRequired();

            builder.Property(o => o.VisitStatus)
                .IsRequired()
                .HasConversion<string>();

            builder.Property(o => o.RejectionReason)
                .HasMaxLength(500);

            // Complex types / Value objects - CargoManifest
            builder.OwnsOne(o => o.CargoManifestLoading,
                (OwnedNavigationBuilder<VesselVisit, CargoManifest> cm) =>
            {
                cm.Property(c => c.NumberOfContainers);
                cm.Property(c => c.IsDangerousCargo);
                cm.Property(c => c.CargoType).HasConversion<string>();

                cm.Property(c => c.ContainerISO)
                    .HasConversion(
                        v => v != null ? string.Join(';', v) : null,
                        v => !string.IsNullOrEmpty(v) ? v.Split(';', StringSplitOptions.RemoveEmptyEntries).ToList() : new List<string>())
                    .HasColumnType("nvarchar(max)")
                    .Metadata.SetValueComparer(new Microsoft.EntityFrameworkCore.ChangeTracking.ValueComparer<List<string>>(
                        (c1, c2) => c1.SequenceEqual(c2),
                        c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                        c => c.ToList()));
            });

            builder.OwnsOne(o => o.CargoManifestUnloading, cm =>
            {
                cm.Property(c => c.NumberOfContainers);
                cm.Property(c => c.IsDangerousCargo);
                cm.Property(c => c.CargoType).HasConversion<string>();

                cm.Property(c => c.ContainerISO)
                .HasConversion(
                    v => v != null ? string.Join(';', v) : null,
                    v => !string.IsNullOrEmpty(v) ? v.Split(';', StringSplitOptions.RemoveEmptyEntries).ToList() : new List<string>())
                .HasColumnType("nvarchar(max)")
                .Metadata.SetValueComparer(new Microsoft.EntityFrameworkCore.ChangeTracking.ValueComparer<List<string>>(
                        (c1, c2) => c1.SequenceEqual(c2),
                        c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                        c => c.ToList()));
            });

            // Collections (Complex Type) - DecisionLogs
            builder.OwnsMany(o => o.DecisionLogs, dl =>
            {
                dl.WithOwner().HasForeignKey("VesselVisitId");
                dl.Property<int>("Id");
                dl.HasKey("Id");
                dl.Property(d => d.Timestamp).IsRequired();
                dl.Property(d => d.DecisionStatus).HasConversion<string>().IsRequired();
                dl.Property(d => d.OfficerId).IsRequired().HasMaxLength(100);
                dl.ToTable("VesselVisitDecisionLogs", SchemaNames.PortManagement);
            });

            // Navigation : VesselVisit MANY-TO-ONE Vessel
            builder.HasOne(o => o.Vessel)
                .WithMany(v => v.VesselVisits)
                .HasForeignKey(o => o.VesselId)
                .HasConstraintName("FK_VesselVisits_Vessels")
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(o => o.VesselId)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new VesselId(guid));

            // Navigation : VesselVisit MANY-TO-ONE Dock
            builder.HasOne(o => o.Dock)
                .WithMany(d => d.VesselVisits)
                .HasForeignKey(o => o.DockId)
                .HasConstraintName("FK_VesselVisits_Docks")
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(o => o.DockId)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new DockId(guid));

            // Navigation : VesselVisit MANY-TO-ONE ShippingAgentRepresentative
            builder.HasOne(o => o.ShippingAgentRepresentative)
                .WithMany(r => r.VesselVisits)
                .HasForeignKey(o => o.ShippingAgentRepresentativeId)
                .HasConstraintName("FK_VesselVisits_ShippingAgentRepresentatives")
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(o => o.ShippingAgentRepresentativeId)
            .HasConversion(
                id => id.AsGuid(),
                guid => new ShippingAgentRepresentativeId(guid));

            // Relationship : VesselVisit MANY-TO-MANY StaffMembers
            builder.HasMany(o => o.StaffMembers)
                .WithMany(s => s.VesselVisits)
                .UsingEntity("VesselVisitStaffMembers");

            // Relationship : VesselVisit MANY-TO-MANY Resources
            builder.HasMany(o => o.Resources)
                .WithMany(r => r.VesselVisits)
                .UsingEntity("VesselVisitResources");

            // Soft Delete
            builder.Property(o => o.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);

            builder.Property(o => o.DeletedAt)
                .IsRequired(false);

            builder.HasQueryFilter(v => !v.IsDeleted);

            // Indexes for performance
            builder.HasIndex(o => o.ETA);
            builder.HasIndex(o => o.ETD);
            builder.HasIndex(o => o.VisitStatus);
            builder.HasIndex(o => o.VesselId);
            builder.HasIndex(o => o.DockId);
        }
    }
}