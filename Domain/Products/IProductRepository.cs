using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Products
{
    public interface IProductRepository: IRepository<Product,ProductId>
    {
    }
}