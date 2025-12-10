using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OEM.Domain.ComplementaryTasks;
using OEM.Domain.VesselVisitExecutions;

namespace OEM.Infrastructure.ComplementaryTasks
{
    public class ComplementaryTaskEntityTypeConfiguration : IEntityTypeConfiguration<ComplementaryTask>
    {
        public void Configure(EntityTypeBuilder<ComplementaryTask> builder)
        {
            builder.ToTable("ComplementaryTasks");
            
            builder.HasKey(ct => ct.Id);
            
            builder.Property(ct => ct.Id)
                .HasConversion(
                    id => id.Value,
                    value => new ComplementaryTaskId(value))
                .IsRequired();

            builder.Property(ct => ct.VesselVisitExecutionId)
                .HasConversion(
                    id => id.Value,
                    value => new VesselVisitExecutionId(value))
                .IsRequired();

            builder.Property(ct => ct.Category)
                .HasConversion<string>()
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(ct => ct.Description)
                .IsRequired()
                .HasMaxLength(500);

            builder.Property(ct => ct.Status)
                .HasConversion<string>()
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(ct => ct.ScheduledStart);
            builder.Property(ct => ct.ActualStart);
            builder.Property(ct => ct.ActualEnd);

            builder.Property(ct => ct.AssignedTo)
                .HasMaxLength(100);

            builder.Property(ct => ct.Notes)
                .HasMaxLength(1000);

            builder.Property(ct => ct.CreatedBy)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(ct => ct.CreatedAt)
                .IsRequired();
        }
    }
}
