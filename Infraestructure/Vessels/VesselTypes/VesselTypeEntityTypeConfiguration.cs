using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Infrastructure.Vessels.VesselTypes
{
    internal class VesselTypeEntityTypeConfiguration : IEntityTypeConfiguration<VesselType>
    {
        public void Configure(EntityTypeBuilder<VesselType> builder)
        {
            builder.ToTable("VesselTypes", SchemaNames.PortManagement);
            
            builder.HasKey(o => o.Id);
            
            // Use delegate-based conversion instead of the generic converter
            builder.Property(o => o.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new VesselTypeId(guid));

            builder.Property(o => o.VesselTypeName)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(o => o.VesselTypeDescription)
                .HasMaxLength(500);

            // Configure OperationalConstraints as owned entity (complex type)
            builder.OwnsOne(o => o.OperationalConstraints, oc =>
            {
                oc.Property(x => x.MaxRows)
                    .HasColumnName("MaxRows")
                    .IsRequired();

                oc.Property(x => x.MaxBays)
                    .HasColumnName("MaxBays")
                    .IsRequired();

                oc.Property(x => x.MaxTiers)
                    .HasColumnName("MaxTiers")
                    .IsRequired();
            });

            // Add unique constraint for VesselTypeName
            builder.HasIndex(o => o.VesselTypeName)
                .IsUnique();

            // Relationship : VesselType ONE-TO-MANY Vessels
            builder.HasMany(vt => vt.Vessels)
                .WithOne(v => v.VesselType)
                .HasForeignKey(v => v.VesselTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Relationship : VesselType MANY-TO-MANY Docks
            builder.HasMany(vt => vt.Docks)
                .WithMany()
                .UsingEntity("VesselTypeDocks");
        }
    }
}