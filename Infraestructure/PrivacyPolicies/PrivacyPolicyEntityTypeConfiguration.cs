using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Infrastructure;

namespace PortManagement.Infraestructure.PrivacyPolicies
{
    internal class PrivacyPolicyEntityTypeConfiguration : IEntityTypeConfiguration<PrivacyPolicy>
    {
        public void Configure(EntityTypeBuilder<PrivacyPolicy> builder)
        {
            builder.ToTable("PrivacyPolicies", SchemaNames.PortManagement);
            
            builder.HasKey(p => p.Id);
            
            builder.Property(p => p.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new PrivacyPolicyId(value)
                );
            
            builder.Property(p => p.Version)
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(p => p.Content)
                .IsRequired()
                .HasMaxLength(10000);

            builder.Property(p => p.EffectiveDate)
                .IsRequired();

            builder.Property(p => p.CreatedBy)
                .IsRequired()
                .HasMaxLength(255);

            builder.Property(p => p.CreatedAt)
                .IsRequired();

            builder.Property(p => p.IsActive)
                .IsRequired();

            builder.HasIndex(p => p.Version)
                .IsUnique();

            builder.HasIndex(p => p.IsActive);
        }
    }
}
