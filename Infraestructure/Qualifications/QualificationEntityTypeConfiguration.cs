using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Qualifications;

namespace PortManagement.Infrastructure.Qualifications
{
    internal class QualificationEntityTypeConfiguration : IEntityTypeConfiguration<Qualification>
    {
        public void Configure(EntityTypeBuilder<Qualification> builder)
        {
            builder.ToTable("Qualifications", SchemaNames.PortManagement);

            builder.HasKey(q => q.Id);

            builder.Property(q => q.Id)
                .HasConversion(
                    id => id.AsString(),
                    value => new QualificationCode(value))
                .HasMaxLength(15);

            builder.Property(q => q.Code)
                .IsRequired()
                .HasMaxLength(15);

            builder.OwnsOne(q => q.Name, name =>
            {
                name.Property(n => n.Value)
                    .HasColumnName("Name")
                    .IsRequired()
                    .HasMaxLength(150);
            });

            // Unique constraint for Code
            builder.HasIndex(q => q.Code)
                .IsUnique();
        }
    }
}