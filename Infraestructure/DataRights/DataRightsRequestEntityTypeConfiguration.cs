using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.DataRights;
using PortManagement.Infrastructure;

namespace PortManagement.Infraestructure.DataRights
{
    public class DataRightsRequestEntityTypeConfiguration : IEntityTypeConfiguration<DataRightsRequest>
    {
        public void Configure(EntityTypeBuilder<DataRightsRequest> builder)
        {
            builder.ToTable("DataRightsRequests", SchemaNames.PortManagement);
            
            builder.HasKey(r => r.Id);
            
            builder.Property(r => r.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new DataRightsRequestId(value)
                )
                .ValueGeneratedNever();

            builder.Property(r => r.UserExternalId)
                .IsRequired()
                .HasMaxLength(255);

            builder.Property(r => r.UserEmail)
                .IsRequired()
                .HasMaxLength(255);

            builder.Property(r => r.RequestType)
                .IsRequired()
                .HasConversion<string>();

            builder.Property(r => r.Status)
                .IsRequired()
                .HasConversion<string>();

            builder.Property(r => r.Details)
                .HasMaxLength(2000);

            builder.Property(r => r.ResponseMessage)
                .HasMaxLength(2000);

            builder.Property(r => r.ExportFormat)
                .HasMaxLength(10);

            builder.Property(r => r.RequestDate)
                .IsRequired();

            builder.Property(r => r.CompletionDate);

            // Indexes for query performance
            builder.HasIndex(r => r.UserExternalId);
            builder.HasIndex(r => r.Status);
            builder.HasIndex(r => r.RequestDate);
        }
    }
}
