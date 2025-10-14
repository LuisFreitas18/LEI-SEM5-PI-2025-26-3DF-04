using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Docks
{
    public class DockService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IDockRepository _repo;

        public DockService(IUnitOfWork unitOfWork, IDockRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<DockDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<DockDto> listDto = list.ConvertAll<DockDto>(dock => new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft
            });

            return listDto;
        }

        public async Task<DockDto> GetByIdAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft
            };
        }

        public async Task<DockDto> AddAsync(CreatingDockDto dto)
        {
            var dock = new Dock(dto.DockName, dto.DockLocation, dto.Length, dto.Depth, dto.MaxDraft, null);

            await this._repo.AddAsync(dock);

            await this._unitOfWork.CommitAsync();

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft
            };
        }

        public async Task<DockDto> UpdateAsync(DockDto dto)
        {
            var dock = await this._repo.GetByIdAsync(new DockId(dto.Id));

            if (dock == null)
                return null;

            dock.ChangeDockName(dto.DockName);
            dock.ChangeDockLocation(dto.DockLocation);
            dock.ChangeLength(dto.Length);
            dock.ChangeDepth(dto.Depth);
            dock.ChangeMaxDraft(dto.MaxDraft);

            await this._unitOfWork.CommitAsync();

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft
            };
        }

        public async Task<DockDto> DeleteAsync(DockId id)
        {
            var dock = await this._repo.GetByIdAsync(id);

            if (dock == null)
                return null;


            await this._unitOfWork.CommitAsync();

            return new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = dock.DockName,
                DockLocation = dock.DockLocation,
                Length = dock.Length,
                Depth = dock.Depth,
                MaxDraft = dock.MaxDraft
            };
        }

        public async Task<List<DockDto>> SearchAsync(string dockName, string dockLocation)
        {
            var allDocks = await this._repo.GetAllAsync();

            var filtered = allDocks;

            if (!string.IsNullOrWhiteSpace(dockName))
                filtered = filtered.FindAll(d => d.DockName != null && d.DockName.Contains(dockName, System.StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(dockLocation))
                filtered = filtered.FindAll(d => d.DockLocation != null && d.DockLocation.Contains(dockLocation, System.StringComparison.OrdinalIgnoreCase));

            return filtered.ConvertAll<DockDto>(d => new DockDto
            {
                Id = d.Id.AsGuid(),
                DockName = d.DockName,
                DockLocation = d.DockLocation,
                Length = d.Length,
                Depth = d.Depth,
                MaxDraft = d.MaxDraft
            });
        }
    }
}