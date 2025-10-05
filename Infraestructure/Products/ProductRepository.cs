using PortManagement.Domain.Products;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Products
{
    public class ProductRepository : BaseRepository<Product, ProductId>,IProductRepository
    {
        public ProductRepository(PortManagementDbContext context):base(context.Products)
        {
           
        }
    }
}