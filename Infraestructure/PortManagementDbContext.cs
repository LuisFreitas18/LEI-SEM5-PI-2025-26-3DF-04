using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Categories;
using PortManagement.Domain.Products;
using PortManagement.Domain.Families;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Docks;

using PortManagement.Infrastructure.Categories;
using PortManagement.Infrastructure.Products;
using PortManagement.Infrastructure.Families;
using PortManagement.Infrastructure.Vessels.VesselTypes;
using PortManagement.Infrastructure.Docks;


namespace PortManagement.Infrastructure
{
    public class PortManagementDbContext : DbContext
    {
        public DbSet<Category> Categories { get; set; }

        public DbSet<Product> Products { get; set; }

        public DbSet<Family> Families { get; set; }

        public DbSet<VesselType> VesselTypes { get; set; }
        public DbSet<Dock> Docks { get; set; }

        public PortManagementDbContext(DbContextOptions options) : base(options)
        {

        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new CategoryEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ProductEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new FamilyEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselTypeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
        }
    }
}