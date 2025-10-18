using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Qualifications;
using PortManagement.Infrastructure;

namespace PortManagement.Infrastructure.Qualifications
{
    internal class QualificationEntityTypeConfiguration : IEntityTypeConfiguration<Qualification>
    {
        public void Configure(EntityTypeBuilder<Qualification> builder)
        {
            builder.ToTable("Qualifications", SchemaNames.PortManagement);

            builder.HasKey(q => q.Id);

            // ID é mapeado para a coluna Code
            builder.Property(q => q.Id)
                .HasConversion(
                    id => id.AsString(),
                    value => new QualificationCode(value))
                .HasColumnName("Code")
                .IsRequired()
                .HasMaxLength(15);

            // Code property - pode ser computed ou ignored se é igual ao ID
            builder.Property(q => q.Code)
                .HasColumnName("Code")  // Mesma coluna que ID
                .IsRequired()
                .HasMaxLength(15);

            // Name como Owned Type
            builder.OwnsOne(q => q.Name, name =>
            {
                name.Property(n => n.Value)
                    .HasColumnName("Name")
                    .IsRequired()
                    .HasMaxLength(100);
            });

            // Unique constraint
            builder.HasIndex(q => q.Id)
                .IsUnique();
        }
    }
}