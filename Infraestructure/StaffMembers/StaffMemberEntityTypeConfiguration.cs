using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PortManagement.Domain.StaffMembers;

namespace PortManagement.Infrastructure.StaffMembers
{
    internal class StaffMemberEntityTypeConfiguration : IEntityTypeConfiguration<StaffMember>
    {
        public void Configure(EntityTypeBuilder<StaffMember> builder)
        {
            builder.ToTable("StaffMembers", SchemaNames.PortManagement);

            builder.HasKey(s => s.Id);

            // StaffId stored as string
            builder.Property(s => s.Id)
                .HasConversion(id => id.AsString(), value => new StaffId((string)value));

            builder.OwnsOne(s => s.ShortName, sn =>
            {
                sn.Property(p => p.Value).HasColumnName("ShortName").IsRequired().HasMaxLength(50);
            });

            builder.OwnsOne(s => s.Email, em =>
            {
                em.Property(p => p.Value).HasColumnName("Email").IsRequired().HasMaxLength(200);
            });

            builder.OwnsOne(s => s.Phone, ph =>
            {
                ph.Property(p => p.Value).HasColumnName("Phone").IsRequired().HasMaxLength(20);
            });

            builder.OwnsOne(s => s.OperationalWindow, ow =>
            {
                ow.Property(p => p.StartDay).HasColumnName("StartDay").IsRequired();
                ow.Property(p => p.EndDay).HasColumnName("EndDay").IsRequired();
                ow.Property(p => p.StartHour).HasColumnName("StartHour").IsRequired();
                ow.Property(p => p.EndHour).HasColumnName("EndHour").IsRequired();
            });

            builder.Property(s => s.Status)
                .IsRequired()
                .HasConversion<string>();

            builder.OwnsOne(s => s.AuditRecord, ar =>
            {
                ar.Property(p => p.DeactivationDate).HasColumnName("DeactivationDate");
                ar.Property(p => p.Reason).HasColumnName("DeactivationReason").HasMaxLength(500);
            });

            // Many-to-Many relationship: StaffMember <-> Qualification
            builder.HasMany(s => s.Qualifications)
                .WithMany()
                .UsingEntity<Dictionary<string, object>>(
                    "StaffMemberQualifications",
                    j => j.HasOne<Domain.Qualifications.Qualification>()
                        .WithMany()
                        .HasForeignKey("QualificationCode")
                        .OnDelete(DeleteBehavior.Cascade),
                    j => j.HasOne<StaffMember>()
                        .WithMany()
                        .HasForeignKey("StaffMemberId")
                        .OnDelete(DeleteBehavior.Cascade),
                    j =>
                    {
                        j.ToTable("StaffMemberQualifications", SchemaNames.PortManagement);
                        j.HasKey("StaffMemberId", "QualificationCode");
                    });

            // Relationship : StaffMember MANY-TO-MANY VesselVisits
            builder.HasMany(s => s.VesselVisits)
                .WithMany(vv => vv.StaffMembers)
                .UsingEntity("VesselVisitStaffMembers");
                
        }
    }
}

