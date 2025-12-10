using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OEM.Domain.OperationPlans;

namespace OEM.Infrastructure.OperationPlans
{
    public class OperationPlanEntityTypeConfiguration : IEntityTypeConfiguration<OperationPlan>
    {
        public void Configure(EntityTypeBuilder<OperationPlan> builder)
        {
            builder.ToTable("OperationPlans", "oem");

            builder.HasKey(op => op.Id);

            builder.Property(op => op.Id)
                .HasConversion(
                    id => id.Value,
                    value => new OperationPlanId(value))
                .IsRequired()
                .HasColumnName("Id");

            builder.Property(op => op.VesselVisitId)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(op => op.VesselName)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(op => op.PlannedArrival)
                .IsRequired();

            builder.Property(op => op.PlannedDeparture)
                .IsRequired();

            builder.Property(op => op.AssignedDockId)
                .HasMaxLength(100);

            builder.Property(op => op.Status)
                .IsRequired()
                .HasConversion<string>();

            builder.Property(op => op.CreatedAt)
                .IsRequired();

            builder.Property(op => op.UpdatedAt);

            builder.Property(op => op.CreatedBy)
                .HasMaxLength(200);

            builder.Property(op => op.SchedulingAlgorithm)
                .HasMaxLength(50);

            builder.Property(op => op.GenerationDate);

            // Configure owned collection for PlannedOperations
            builder.OwnsMany(op => op.Operations, po =>
            {
                po.ToTable("PlannedOperations", "oem");
                po.WithOwner().HasForeignKey("OperationPlanId");
                po.Property<int>("Id").ValueGeneratedOnAdd();
                po.HasKey("Id");

                po.Property(p => p.OperationType).IsRequired().HasMaxLength(50);
                po.Property(p => p.ContainerCount).IsRequired();
                po.Property(p => p.PlannedStart).IsRequired();
                po.Property(p => p.PlannedEnd).IsRequired();
                po.Property(p => p.AssignedResourceId).HasMaxLength(100);
            });

            // Index for faster queries
            builder.HasIndex(op => op.VesselVisitId);
            builder.HasIndex(op => new { op.PlannedArrival, op.PlannedDeparture });
        }
    }
}
