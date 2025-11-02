using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Infrastructure.Vessels.VesselRecords
{
    public class VesselEntityTypeConfiguration : IEntityTypeConfiguration<Vessel>
    {
        public void Configure(EntityTypeBuilder<Vessel> builder)
        {
            builder.ToTable("Vessels");

            builder.HasKey(v => v.Id);
            builder.Property(v => v.Id)
                .HasConversion(id => id.AsGuid(), guid => new VesselId(guid));

            // IMO Number is unique and required
            builder.Property(v => v.IMONumber)
                .IsRequired()
                .HasMaxLength(7);

            builder.HasIndex(v => v.IMONumber)
                .IsUnique()
                .HasDatabaseName("IX_Vessels_IMONumber");

            builder.Property(v => v.VesselName)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(v => v.Owner)
                .IsRequired()
                .HasMaxLength(200);

            // Configure Captain as owned entity (complex type)
            builder.OwnsOne(v => v.Captain, captain =>
            {
                captain.Property(c => c.Name)
                .HasColumnName("CaptainName")
                .HasMaxLength(100)
                .IsRequired();

                captain.Property(c => c.Role)
                .HasColumnName("CaptainRole")
                .HasMaxLength(50)
                .IsRequired();
            });
            
            builder.Navigation(v => v.Captain).IsRequired();

            // Configure Crew and SafetyCrew as owned collections
            builder.OwnsMany(v => v.Crew, crew =>
            {
                crew.ToTable("VesselCrew");
                crew.WithOwner().HasForeignKey("VesselId");
                crew.Property<int>("Id");
                crew.HasKey("Id");
                crew.Property(c => c.Name).HasMaxLength(100);
                crew.Property(c => c.Role).HasMaxLength(50);
            });

            builder.OwnsMany(v => v.SafetyCrew, safety =>
            {
                safety.ToTable("VesselSafetyCrew");
                safety.WithOwner().HasForeignKey("VesselId");
                safety.Property<int>("Id");
                safety.HasKey("Id");
                safety.Property(s => s.Name).HasMaxLength(100);
                safety.Property(s => s.Role).HasMaxLength(50);
            });

            // Relationship : Vessel MANY-TO-ONE VesselType
            builder.HasOne(v => v.VesselType)
                .WithMany(vt => vt.Vessels)
                .HasForeignKey(v => v.VesselTypeId)
                .HasConstraintName("FK_Vessels_VesselTypes")
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(v => v.VesselTypeId)
                .HasConversion(id => id.AsGuid(), guid => new VesselTypeId(guid))
                .IsRequired();
        }
    }
}