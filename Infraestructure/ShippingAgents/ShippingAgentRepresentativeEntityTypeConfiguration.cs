using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Infrastructure.Shared;


namespace PortManagement.Infrastructure.ShippingAgents.Representatives
{
    internal class ShippingAgentRepresentativeEntityTypeConfiguration : IEntityTypeConfiguration<ShippingAgentRepresentative>
    {
        public void Configure(EntityTypeBuilder<ShippingAgentRepresentative> builder)
        {
            builder.ToTable("ShippingAgentRepresentatives", SchemaNames.PortManagement);


            builder.HasKey(r => r.Id);


            builder.Property(r => r.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    guid => new ShippingAgentRepresentativeId(guid));

// Required FK to Organization with conversion
            builder.Property(r => r.OrganizationId)
                .HasConversion(id => id.AsGuid(), guid => new ShippingAgentOrganizationId(guid))
                .HasColumnName("ShippingAgentOrganizationId")
                .IsRequired();

// Relationship: many reps to one org
            builder.HasOne<ShippingAgentOrganization>()
                .WithMany(o => o.Representatives)
                .HasForeignKey(r => r.OrganizationId)
                .OnDelete(DeleteBehavior.Cascade);


// Configure RepresentativeName value object
            builder.OwnsOne(r => r.Name, nameBuilder =>
            {
                nameBuilder.Property(n => n.Value)
                    .HasColumnName("Name")
                    .IsRequired()
                    .HasMaxLength(200);
            });


// Configure CredentialReference value object
            builder.OwnsOne(r => r.Credential, credBuilder =>
            {
                credBuilder.Property(c => c.CitizenId)
                    .HasColumnName("CitizenId")
                    .IsRequired()
                    .HasMaxLength(50);


                credBuilder.Property(c => c.Nationality)
                    .HasColumnName("Nationality")
                    .IsRequired()
                    .HasMaxLength(50);


                credBuilder.Property(c => c.Email)
                    .HasColumnName("Email")
                    .IsRequired()
                    .HasMaxLength(100);


                credBuilder.Property(c => c.PhoneNumber)
                    .HasColumnName("PhoneNumber")
                    .IsRequired()
                    .HasMaxLength(20);
            });
        }
    }
}