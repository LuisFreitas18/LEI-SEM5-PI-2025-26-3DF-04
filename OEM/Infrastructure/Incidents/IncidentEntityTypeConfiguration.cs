using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OEM.Domain.Incidents;
using OEM.Domain.VesselVisitExecutions;

namespace OEM.Infrastructure.Incidents
{
    public class IncidentEntityTypeConfiguration : IEntityTypeConfiguration<Incident>
    {
        public void Configure(EntityTypeBuilder<Incident> builder)
        {
            builder.ToTable("Incidents");
            
            builder.HasKey(i => i.Id);
            
            builder.Property(i => i.Id)
                .HasConversion(
                    id => id.Value,
                    value => new IncidentId(value))
                .IsRequired();

            builder.Property(i => i.VesselVisitExecutionId)
                .HasConversion(
                    id => id.Value,
                    value => new VesselVisitExecutionId(value))
                .IsRequired();

            builder.Property(i => i.Type)
                .HasConversion<string>()
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(i => i.Severity)
                .HasConversion<string>()
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(i => i.Description)
                .IsRequired()
                .HasMaxLength(1000);

            builder.Property(i => i.OccurredAt)
                .IsRequired();

            builder.Property(i => i.Delay)
                .IsRequired();

            builder.Property(i => i.IsResolved)
                .IsRequired();

            builder.Property(i => i.ResolvedAt);

            builder.Property(i => i.Resolution)
                .HasMaxLength(1000);

            builder.Property(i => i.ReportedBy)
                .IsRequired()
                .HasMaxLength(100);
        }
    }
}
