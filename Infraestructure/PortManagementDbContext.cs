using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Categories;
using PortManagement.Domain.Products;
using PortManagement.Domain.Families;
using PortManagement.Infrastructure.Categories;
using PortManagement.Infrastructure.Products;

namespace PortManagement.Infrastructure
{
    public class PortManagementDbContext : DbContext
    {
        public DbSet<Category> Categories { get; set; }

        public DbSet<Product> Products { get; set; }

        public DbSet<Family> Families { get; set; }

        public PortManagementDbContext(DbContextOptions options) : base(options)
        {

        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new CategoryEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ProductEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new FamilyEntityTypeConfiguration());
        }
    }
}