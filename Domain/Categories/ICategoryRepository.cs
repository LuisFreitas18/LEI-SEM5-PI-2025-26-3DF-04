
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Categories
{
    public interface ICategoryRepository: IRepository<Category, CategoryId>
    {
    }
}