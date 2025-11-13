using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Docks;
using System;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Resources;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class VesselVisitService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselVisitRepository _repo;
        private readonly IDockRepository _dockRepo;
        private readonly IShippingAgentOrganizationRepository _shippingAgentOrganizationRepo;
        private readonly IStaffMemberRepository _staffMemberRepo;
        private readonly IResourceRepository _resourceRepo;

        public VesselVisitService(IUnitOfWork unitOfWork, IVesselVisitRepository repo, IDockRepository dockRepo, IShippingAgentOrganizationRepository shippingAgentOrganizationRepo, IStaffMemberRepository staffMemberRepo, IResourceRepository resourceRepo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._dockRepo = dockRepo;
            this._shippingAgentOrganizationRepo = shippingAgentOrganizationRepo;
            this._staffMemberRepo = staffMemberRepo;
            this._resourceRepo = resourceRepo;
        }

        public async Task<List<VesselVisitDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            return MapToDtoList(list);
        }

        public async Task<List<VesselVisitDto>> GetAllIncludingDeletedAsync()
        {
            var list = await this._repo.GetAllIncludingDeletedAsync();

            return MapToDtoList(list);
        }

        public async Task<VesselVisitDto> GetByIdAsync(VesselVisitId id)
        {
            var v = await this._repo.GetByIdIncludingDeletedAsync(id);

            if (v == null)
                return null;

            return MapToDto(v);
        }

        public async Task<VesselVisitDto> AddAsync(CreatingVesselVisitDto dto)
        {
            // verify Visit ID uniqueness
            if (await this._repo.ExistsWithVisitIdAsync(dto.VisitId))
                throw new BusinessRuleValidationException($"A vessel visit with Visit ID '{dto.VisitId}' already exists.");


            // VesselVisit(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus, CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading, VesselId vesselId, DockId dockId, ShippingAgentRepresentativeId shippingAgentRepresentativeId, string rejectionReason = null)
            var vesselVisit = new VesselVisit(dto.VisitId, dto.ETA, dto.ETD, VisitStatusEnum.InProgress, dto.CargoManifestLoading, dto.CargoManifestUnloading, new VesselId(dto.VesselId), null, new ShippingAgentRepresentativeId(dto.ShippingAgentRepresentativeId), null);

            // assign staff members
            foreach (var staffMemberId in dto.StaffMembers)
            {
                var staffMember = await this._staffMemberRepo.GetByIdAsync(new StaffId(staffMemberId));
                if (staffMember != null)
                {
                    vesselVisit.AddStaffMember(staffMember);
                }
            }

            // assign resources
            foreach (var resourceId in dto.Resources)
            {
                var resource = await this._resourceRepo.GetByIdAsync(new ResourceId(resourceId));
                if (resource != null)
                {
                    vesselVisit.AddResource(resource);
                }
            }

            await this._repo.AddAsync(vesselVisit);

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<VesselVisitDto> UpdateAsync(Guid id, UpdateVesselVisitDto dto)
        {
            var vesselVisit = await this._repo.GetByIdAsync(new VesselVisitId(id));

            if (vesselVisit == null)
                return null;

            // verify area ID uniqueness
            if (await this._repo.ExistsWithVisitIdExceptIdAsync(dto.VisitId, vesselVisit.Id))
                throw new BusinessRuleValidationException($"A vessel visit with ID '{dto.VisitId}' already exists.");

            // change all fields
            vesselVisit.ChangeETA(dto.ETA);
            vesselVisit.ChangeETD(dto.ETD);
            vesselVisit.ChangeVisitStatus(dto.VisitStatus, dto.RejectionReason);
            vesselVisit.ChangeRejectionReason(dto.RejectionReason);
            vesselVisit.ChangeDecisionLogs(dto.DecisionLogs);
            vesselVisit.ChangeCargoManifestLoading(dto.CargoManifestLoading);
            vesselVisit.ChangeCargoManifestUnloading(dto.CargoManifestUnloading);
            vesselVisit.ChangeStaffMembers(dto.StaffMembers);
            vesselVisit.ChangeResources(dto.Resources);

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<VesselVisitDto> ApproveVisitAsync(Guid id, ApproveVesselVisitDto dto)
        {
            var vesselVisit = await this._repo.GetByIdAsync(new VesselVisitId(id));

            if (vesselVisit == null)
                throw new ArgumentException("Vessel visit not found.");

            var dock = await this._dockRepo.GetByIdAsync(new DockId(dto.DockId));

            if (dock == null)
                throw new ArgumentException("Dock not found.");

            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Approved, null);

            vesselVisit.AssignDock(dock);

            vesselVisit.AddDecisionLog(new DecisionLog(
                DateTime.UtcNow,
                VisitStatusEnum.Approved,
                dto.OfficerId
            ));

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<VesselVisitDto> RejectVisitAsync(Guid id, RejectVesselVisitDto dto)
        {
            var vesselVisit = await this._repo.GetByIdAsync(new VesselVisitId(id));

            if (vesselVisit == null)
                throw new ArgumentException("Vessel visit not found.");

            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Rejected, dto.RejectionReason);

            vesselVisit.AddDecisionLog(new DecisionLog(
                DateTime.UtcNow,
                VisitStatusEnum.Rejected,
                dto.OfficerId
            ));

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<VesselVisitDto> HardDeleteAsync(VesselVisitId id)
        {
            var vesselVisit = await this._repo.GetByIdAsync(id);

            if (vesselVisit == null)
                throw new ArgumentException($"Vessel visit with id '{id.AsGuid()}' not found.");

            this._repo.Remove(vesselVisit);

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<VesselVisitDto> SoftDeleteAsync(VesselVisitId id)
        {
            var vesselVisit = await this._repo.GetByIdAsync(id);

            if (vesselVisit == null)
                return null;

            // Mark as deleted
            vesselVisit.SoftDelete();

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<VesselVisitDto> RestoreAsync(VesselVisitId id)
        {
            var vesselVisit = await this._repo.GetByIdIncludingDeletedAsync(id);

            if (vesselVisit == null)
                return null;

            // Mark as not deleted
            vesselVisit.Restore();

            await this._unitOfWork.CommitAsync();

            return MapToDto(vesselVisit);
        }

        public async Task<List<VesselVisitDto>> SearchAsync(bool includeDeleted, string vesselId, string status, string shippingAgentRepresentativeId, DateTime? eta, DateTime? etd)
        {
            var allVesselVisits = includeDeleted ? await this._repo.GetAllIncludingDeletedAsync() : await this._repo.GetAllAsync();

            var filtered = allVesselVisits;

            if (!string.IsNullOrWhiteSpace(vesselId))
            {
                if (Guid.TryParse(vesselId, out Guid vesselGuid))
                {
                    filtered = filtered.FindAll(v => v.VesselId != null && v.VesselId.AsGuid() == vesselGuid);
                }
            }

            if (!string.IsNullOrWhiteSpace(status))
                filtered = filtered.FindAll(v => v.VisitStatus.ToString().Equals(status, StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(shippingAgentRepresentativeId))
                filtered = filtered.FindAll(v => v.ShippingAgentRepresentativeId != null && v.ShippingAgentRepresentativeId.AsGuid().ToString() == shippingAgentRepresentativeId);

            if (eta.HasValue)
                filtered = filtered.FindAll(v => v.ETA.Date == eta.Value.Date);

            if (etd.HasValue)
                filtered = filtered.FindAll(v => v.ETD.Date == etd.Value.Date);

            return MapToDtoList(filtered);
        }

        public async Task<List<VesselVisitDto>> GetAllFromMyShippingAgentOrganizationAsync(ShippingAgentRepresentativeId shippingAgentId, bool includeDeleted, string vesselId, string status, string shippingAgentRepresentativeId, DateTime? eta, DateTime? etd)
        {
            var allVesselVisits = includeDeleted ? await this._repo.GetAllIncludingDeletedAsync() : await this._repo.GetAllAsync();

            var shippingAgentOrganization = await this._shippingAgentOrganizationRepo.GetByRepresentativeIdAsync(shippingAgentId);

            if (shippingAgentOrganization == null)
            {
                throw new ArgumentException($"No shipping agent organization found for representative ID: {shippingAgentId.AsGuid()}");
            }

            var shippingAgentsFromSameOrganization = await this._shippingAgentOrganizationRepo.GetRepresentativesByOrganizationIdAsync(shippingAgentOrganization.Id);

            if (shippingAgentsFromSameOrganization == null || shippingAgentsFromSameOrganization.Count == 0)
            {
                return new List<VesselVisitDto>();
            }

            var filtered = allVesselVisits.FindAll(vv =>
                shippingAgentsFromSameOrganization.Exists(sa => sa.Id.Equals(vv.ShippingAgentRepresentativeId))
            );

            // Apply filters
            if (!string.IsNullOrWhiteSpace(vesselId))
            {
                if (Guid.TryParse(vesselId, out Guid vesselGuid))
                {
                    filtered = filtered.FindAll(v => v.VesselId != null && v.VesselId.AsGuid() == vesselGuid);
                }
            }

            if (!string.IsNullOrWhiteSpace(status))
                filtered = filtered.FindAll(v => v.VisitStatus.ToString().Equals(status, StringComparison.OrdinalIgnoreCase));

            if (!string.IsNullOrWhiteSpace(shippingAgentRepresentativeId))
                filtered = filtered.FindAll(v => v.ShippingAgentRepresentativeId != null && v.ShippingAgentRepresentativeId.AsGuid().ToString() == shippingAgentRepresentativeId);

            if (eta.HasValue)
                filtered = filtered.FindAll(v => v.ETA.Date == eta.Value.Date);

            if (etd.HasValue)
                filtered = filtered.FindAll(v => v.ETD.Date == etd.Value.Date);

            return MapToDtoList(filtered);
        }

        private VesselVisitDto MapToDto(VesselVisit v)
        {
            return new VesselVisitDto
            {
                Id = v.Id.AsGuid(),
                VisitId = v.VisitId,
                ETA = v.ETA,
                ETD = v.ETD,
                VisitStatus = v.VisitStatus,
                RejectionReason = v.RejectionReason,
                DecisionLogs = v.DecisionLogs,
                CargoManifestLoading = v.CargoManifestLoading,
                CargoManifestUnloading = v.CargoManifestUnloading,
                Vessel = v.Vessel,
                Dock = v.Dock,
                StaffMembers = v.StaffMembers,
                Resources = v.Resources,
                ShippingAgentRepresentative = v.ShippingAgentRepresentative,
                IsDeleted = v.IsDeleted,
                DeletedAt = v.DeletedAt
            };
        }

        private List<VesselVisitDto> MapToDtoList(List<VesselVisit> visits)
        {
            return visits.ConvertAll(MapToDto);
        }
    }
}
