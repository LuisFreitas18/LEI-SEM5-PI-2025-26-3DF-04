using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Infrastructure;

namespace PortManagement.Infraestructure.PrivacyPolicies
{
    internal class UserPolicyAcceptanceEntityTypeConfiguration : IEntityTypeConfiguration<UserPolicyAcceptance>
    {
        public void Configure(EntityTypeBuilder<UserPolicyAcceptance> builder)
        {
            builder.ToTable("UserPolicyAcceptances", SchemaNames.PortManagement);
            
            builder.HasKey(a => a.Id);

            builder.Property(a => a.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new UserPolicyAcceptanceId(value)
                );

            builder.Property(a => a.PrivacyPolicyId)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new PrivacyPolicyId(value)
                );

            builder.Property(a => a.UserId)
                .IsRequired()
                .HasMaxLength(255);

            builder.Property(a => a.AcceptedAt)
                .IsRequired();

            builder.Property(a => a.IpAddress)
                .HasMaxLength(50);

            builder.HasOne(a => a.PrivacyPolicy)
                .WithMany()
                .HasForeignKey(a => a.PrivacyPolicyId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(a => new { a.UserId, a.PrivacyPolicyId })
                .IsUnique();
        }
    }
}
