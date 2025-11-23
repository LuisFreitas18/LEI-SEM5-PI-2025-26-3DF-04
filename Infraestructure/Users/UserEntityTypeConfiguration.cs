using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.Users;

namespace PortManagement.Infrastructure.Users
{
    internal class UserEntityTypeConfiguration : IEntityTypeConfiguration<User>
    {
        public void Configure(EntityTypeBuilder<User> builder)
        {
            builder.ToTable("Users", SchemaNames.PortManagement);

            builder.HasKey(u => u.Id);
            builder.Property(u => u.Id)
                .HasConversion(id => id.AsString(), value => new UserId((string)value));

            builder.Property(u => u.ExternalUserId)
                .HasMaxLength(200)
                .IsRequired();
            builder.HasIndex(u => u.ExternalUserId)
                .IsUnique();

            builder.Property(u => u.Email)
                .HasMaxLength(200)
                .IsRequired();
            builder.HasIndex(u => u.Email)
                .IsUnique();

            builder.Property(u => u.Name)
                .HasMaxLength(200)
                .IsRequired();

            builder.Property(u => u.Status)
                .HasConversion<string>()
                .IsRequired();

            var rolesComparer = new ValueComparer<List<UserRole>>(
                (c1, c2) => c1.SequenceEqual(c2),
                c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                c => c.ToList());

            builder.Property(u => u.Roles)
                .HasConversion(
                    roles => string.Join(',', roles ?? new List<UserRole>()),
                    raw => string.IsNullOrWhiteSpace(raw)
                        ? new List<UserRole>()
                        : raw.Split(',', StringSplitOptions.RemoveEmptyEntries)
                            .Select(r => Enum.Parse<UserRole>(r))
                            .ToList())
                .HasColumnName("Roles")
                .IsRequired()
                .Metadata.SetValueComparer(rolesComparer);

            builder.Property(u => u.ActivationToken)
                .HasMaxLength(200);

            builder.Property(u => u.ActivationTokenExpiresAt);
            builder.Property(u => u.CreatedAt)
                .IsRequired();
            builder.Property(u => u.UpdatedAt);
        }
    }
}
