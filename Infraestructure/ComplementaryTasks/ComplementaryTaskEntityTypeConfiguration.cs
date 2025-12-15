using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.ComplementaryTasks;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Infrastructure.ComplementaryTasks
{
    internal class ComplementaryTaskEntityTypeConfiguration : IEntityTypeConfiguration<ComplementaryTask>
    {
        public void Configure(EntityTypeBuilder<ComplementaryTask> builder)
        {
            builder.ToTable("ComplementaryTasks", SchemaNames.PortManagement);

            builder.HasKey(ct => ct.Id);

            builder.Property(ct => ct.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new ComplementaryTaskId(guid));

            builder.Property(ct => ct.TaskId)
                .IsRequired()
                .HasMaxLength(50);

            builder.HasIndex(ct => ct.TaskId)
                .IsUnique();

            // TaskCategory - Owned Entity
            builder.OwnsOne(ct => ct.Category, category =>
            {
                category.Property(c => c.Name)
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnName("CategoryName");

                category.Property(c => c.Description)
                    .HasMaxLength(500)
                    .HasColumnName("CategoryDescription");
            });

            builder.Property(ct => ct.ResponsibleTeam)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(ct => ct.StartTime)
                .IsRequired();

            builder.Property(ct => ct.EndTime);

            builder.Property(ct => ct.Status)
                .IsRequired()
                .HasConversion<string>();

            builder.Property(ct => ct.SuspendsCargoOperations)
                .IsRequired();

            // Foreign Key to VesselVisit
            builder.Property(ct => ct.VesselVisitId)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new VesselVisitId(guid))
                .IsRequired();

            builder.HasOne(ct => ct.VesselVisit)
                .WithMany()
                .HasForeignKey(ct => ct.VesselVisitId)
                .OnDelete(DeleteBehavior.Restrict);

            // Audit fields
            builder.Property(ct => ct.CreatedAt)
                .IsRequired();

            builder.Property(ct => ct.UpdatedAt);

            // Soft delete
            builder.Property(ct => ct.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);

            builder.Property(ct => ct.DeletedAt);

            // Query filter for soft delete
            builder.HasQueryFilter(ct => !ct.IsDeleted);
        }
    }
}
