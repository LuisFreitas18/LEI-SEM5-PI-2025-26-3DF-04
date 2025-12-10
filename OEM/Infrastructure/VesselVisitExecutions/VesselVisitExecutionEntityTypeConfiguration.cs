using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OEM.Domain.VesselVisitExecutions;

namespace OEM.Infrastructure.VesselVisitExecutions
{
    public class VesselVisitExecutionEntityTypeConfiguration : IEntityTypeConfiguration<VesselVisitExecution>
    {
        public void Configure(EntityTypeBuilder<VesselVisitExecution> builder)
        {
            builder.ToTable("VesselVisitExecutions");
            
            builder.HasKey(vve => vve.Id);
            
            builder.Property(vve => vve.Id)
                .HasConversion(
                    id => id.Value,
                    value => new VesselVisitExecutionId(value))
                .IsRequired();

            builder.Property(vve => vve.VesselVisitId)
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(vve => vve.OperationPlanId)
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(vve => vve.ActualArrival);
            builder.Property(vve => vve.ActualDeparture);

            builder.Property(vve => vve.Status)
                .HasConversion<string>()
                .IsRequired()
                .HasMaxLength(50);

            // Configure owned collection for ExecutedOperations
            builder.OwnsMany(vve => vve.Operations, eo =>
            {
                eo.ToTable("ExecutedOperations");
                eo.WithOwner().HasForeignKey("VesselVisitExecutionId");
                
                eo.Property<int>("Id").ValueGeneratedOnAdd();
                eo.HasKey("Id");
                
                eo.Property(o => o.OperationType)
                    .IsRequired()
                    .HasMaxLength(50);
                
                eo.Property(o => o.ContainerCount)
                    .IsRequired();
                
                eo.Property(o => o.ActualStart)
                    .IsRequired();
                
                eo.Property(o => o.ActualEnd)
                    .IsRequired();
                
                eo.Property(o => o.AssignedResourceId)
                    .HasMaxLength(50);
                
                eo.Property(o => o.Notes)
                    .HasMaxLength(1000);
            });

            // Incidents are separate entities, not owned
            builder.HasMany(vve => vve.Incidents)
                .WithOne()
                .HasForeignKey(i => i.VesselVisitExecutionId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
