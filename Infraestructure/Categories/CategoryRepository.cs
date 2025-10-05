using PortManagement.Domain.Categories;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Categories
{
    public class CategoryRepository : BaseRepository<Category, CategoryId>, ICategoryRepository
    {
    
        public CategoryRepository(PortManagementDbContext context):base(context.Categories)
        {
           
        }


    }
}