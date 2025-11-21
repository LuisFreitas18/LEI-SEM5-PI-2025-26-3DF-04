using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.ShippingAgents.Representatives;


namespace PortManagement.Infrastructure.ShippingAgents
{
    internal class ShippingAgentOrganizationEntityTypeConfiguration : IEntityTypeConfiguration<ShippingAgentOrganization>
    {
        public void Configure(EntityTypeBuilder<ShippingAgentOrganization> builder)
        {
            builder.ToTable("ShippingAgentOrganizations", SchemaNames.PortManagement);


            builder.HasKey(o => o.Id);


            builder.Property(o => o.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new ShippingAgentOrganizationId(guid));


            builder.Property(o => o.LegalName)
                .IsRequired()
                .HasMaxLength(200);


            builder.Property(o => o.AlternativeName)
                .IsRequired()
                .HasMaxLength(200);


            builder.Property(o => o.Address)
                .IsRequired()
                .HasMaxLength(300);


            builder.Property(o => o.TaxNumber)
                .IsRequired()
                .HasMaxLength(50);


            // Relationships: One-to-Many with Representatives (required)
            builder.HasMany(o => o.Representatives)
                .WithOne()
                .HasForeignKey(r => r.OrganizationId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}