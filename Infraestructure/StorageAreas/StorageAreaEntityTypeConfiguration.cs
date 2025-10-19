using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.StorageAreas;

namespace PortManagement.Infrastructure.StorageAreas
{
    public class StorageAreaEntityTypeConfiguration : IEntityTypeConfiguration<StorageArea>
    {
        public void Configure(EntityTypeBuilder<StorageArea> builder)
        {
            builder.ToTable("StorageAreas");

            builder.HasKey(sa => sa.Id);
            builder.Property(sa => sa.Id)
                .HasConversion(id => id.AsGuid(), guid => new StorageAreaId(guid));

            builder.Property(sa => sa.AreaId)
                .IsRequired()
                .HasMaxLength(50);

            builder.HasIndex(sa => sa.AreaId)
                .IsUnique()
                .HasDatabaseName("IX_StorageAreas_AreaId");

            builder.Property(sa => sa.MaxCapacityTEU)
                .IsRequired();

            builder.Property(sa => sa.CurrentOccupancyTEU)
                .IsRequired();

            builder.Property(sa => sa.Location)
                .IsRequired();

            builder.Property(sa => sa.StorageType)
                .IsRequired()
                .HasConversion<string>();
                
            // Add unique constraint for AreaId
            builder.HasIndex(sa => sa.AreaId)
                .IsUnique();

            // Relationship : StorageArea MANY-TO-MANY Docks
            builder.HasMany(sa => sa.Docks)
                .WithMany()
                .UsingEntity("StorageAreaDocks");
        }
    }
}