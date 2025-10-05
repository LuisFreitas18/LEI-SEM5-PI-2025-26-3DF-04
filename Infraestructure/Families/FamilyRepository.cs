using PortManagement.Domain.Families;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Families
{
    public class FamilyRepository : BaseRepository<Family, FamilyId>, IFamilyRepository
    {
      
        public FamilyRepository(PortManagementDbContext context):base(context.Families)
        {
            
        }

    }
}