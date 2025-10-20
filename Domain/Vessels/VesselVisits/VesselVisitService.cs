using System.Threading.Tasks;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Docks;
using System;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Resources;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class VesselVisitService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselVisitRepository _repo;
        private readonly IVesselRepository _vesselRepo;
        private readonly IDockRepository _dockRepo;
        private readonly IShippingAgentRepresentativeRepository _shippingAgentRepresentativeRepo;
        private readonly IStaffMemberRepository _staffMemberRepo;
        private readonly IResourceRepository _resourceRepo;

        public VesselVisitService(IUnitOfWork unitOfWork, IVesselVisitRepository repo, IVesselRepository vesselRepo, IDockRepository dockRepo, IShippingAgentRepresentativeRepository shippingAgentRepresentativeRepo, IStaffMemberRepository staffMemberRepo, IResourceRepository resourceRepo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
            this._vesselRepo = vesselRepo;
            this._dockRepo = dockRepo;
            this._shippingAgentRepresentativeRepo = shippingAgentRepresentativeRepo;
            this._staffMemberRepo = staffMemberRepo;
            this._resourceRepo = resourceRepo;
        }

        public async Task<List<VesselVisitDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();

            List<VesselVisitDto> listDto = list.ConvertAll<VesselVisitDto>(v => new VesselVisitDto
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
                VesselId = v.VesselId,
                DockId = v.DockId,
                StaffMembers = v.StaffMembers,
                Resources = v.Resources,
                ShippingAgentRepresentativeId = v.ShippingAgentRepresentativeId
            });

            return listDto;
        }

        public async Task<VesselVisitDto> GetByIdAsync(VesselVisitId id)
        {
            var v = await this._repo.GetByIdAsync(id);

            if (v == null)
                return null;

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
                VesselId = v.VesselId,
                DockId = v.DockId,
                StaffMembers = v.StaffMembers,
                Resources = v.Resources,
                ShippingAgentRepresentativeId = v.ShippingAgentRepresentativeId
            };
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
                var resource = await this._resourceRepo.GetByIdAsync(new ResourceCode(resourceId));
                if (resource != null)
                {
                    vesselVisit.AddResource(resource);
                }
            }

            await this._repo.AddAsync(vesselVisit);

            await this._unitOfWork.CommitAsync();

            return new VesselVisitDto
            {
                Id = vesselVisit.Id.AsGuid(),
                VisitId = vesselVisit.VisitId,
                ETA = vesselVisit.ETA,
                ETD = vesselVisit.ETD,
                VisitStatus = vesselVisit.VisitStatus,
                RejectionReason = vesselVisit.RejectionReason,
                DecisionLogs = vesselVisit.DecisionLogs,
                CargoManifestLoading = vesselVisit.CargoManifestLoading,
                CargoManifestUnloading = vesselVisit.CargoManifestUnloading,
                VesselId = vesselVisit.VesselId,
                DockId = vesselVisit.DockId,
                StaffMembers = vesselVisit.StaffMembers,
                Resources = vesselVisit.Resources,
                ShippingAgentRepresentativeId = vesselVisit.ShippingAgentRepresentativeId
            };
        }

        public async Task<VesselVisitDto> ApproveVisitAsync(VesselVisitId id)
        {
            var vesselVisit = await this._repo.GetByIdAsync(id);

            if (vesselVisit == null)
                return null;

            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Approved, null);

            await this._unitOfWork.CommitAsync();

            return new VesselVisitDto
            {
                Id = vesselVisit.Id.AsGuid(),
                VisitId = vesselVisit.VisitId,
                ETA = vesselVisit.ETA,
                ETD = vesselVisit.ETD,
                VisitStatus = vesselVisit.VisitStatus,
                RejectionReason = vesselVisit.RejectionReason,
                DecisionLogs = vesselVisit.DecisionLogs,
                CargoManifestLoading = vesselVisit.CargoManifestLoading,
                CargoManifestUnloading = vesselVisit.CargoManifestUnloading,
                VesselId = vesselVisit.VesselId,
                DockId = vesselVisit.DockId,
                StaffMembers = vesselVisit.StaffMembers,
                Resources = vesselVisit.Resources,
                ShippingAgentRepresentativeId = vesselVisit.ShippingAgentRepresentativeId
            };
        }

        public async Task<VesselVisitDto> UpdateAsync(VesselVisitDto dto)
        {
            var vesselVisit = await this._repo.GetByIdAsync(new VesselVisitId(dto.Id));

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

            return new VesselVisitDto
            {
                Id = vesselVisit.Id.AsGuid(),
                VisitId = vesselVisit.VisitId,
                ETA = vesselVisit.ETA,
                ETD = vesselVisit.ETD,
                VisitStatus = vesselVisit.VisitStatus,
                RejectionReason = vesselVisit.RejectionReason,
                DecisionLogs = vesselVisit.DecisionLogs,
                CargoManifestLoading = vesselVisit.CargoManifestLoading,
                CargoManifestUnloading = vesselVisit.CargoManifestUnloading,
                VesselId = vesselVisit.VesselId,
                DockId = vesselVisit.DockId,
                StaffMembers = vesselVisit.StaffMembers,
                Resources = vesselVisit.Resources,
                ShippingAgentRepresentativeId = vesselVisit.ShippingAgentRepresentativeId
            };
        }

        public async Task<VesselVisitDto> ApproveVisitAsync(ApproveVesselVisitDto dto)
        {
            var vesselVisit = await this._repo.GetByIdAsync(new VesselVisitId(dto.VesselVisitId));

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

            return new VesselVisitDto
            {
                Id = vesselVisit.Id.AsGuid(),
                VisitId = vesselVisit.VisitId,
                ETA = vesselVisit.ETA,
                ETD = vesselVisit.ETD,
                VisitStatus = vesselVisit.VisitStatus,
                RejectionReason = vesselVisit.RejectionReason,
                DecisionLogs = vesselVisit.DecisionLogs,
                CargoManifestLoading = vesselVisit.CargoManifestLoading,
                CargoManifestUnloading = vesselVisit.CargoManifestUnloading,
                VesselId = vesselVisit.VesselId,
                DockId = vesselVisit.DockId,
                StaffMembers = vesselVisit.StaffMembers,
                Resources = vesselVisit.Resources,
                ShippingAgentRepresentativeId = vesselVisit.ShippingAgentRepresentativeId
            };
        }

        public async Task<VesselVisitDto> RejectVisitAsync(RejectVesselVisitDto dto)
        {
            var vesselVisit = await this._repo.GetByIdAsync(new VesselVisitId(dto.VesselVisitId));

            if (vesselVisit == null)
                throw new ArgumentException("Vessel visit not found.");

            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Rejected, dto.RejectionReason);

            vesselVisit.AddDecisionLog(new DecisionLog(
                DateTime.UtcNow,
                VisitStatusEnum.Rejected,
                dto.OfficerId
            ));

            await this._unitOfWork.CommitAsync();

            return new VesselVisitDto
            {
                Id = vesselVisit.Id.AsGuid(),
                VisitId = vesselVisit.VisitId,
                ETA = vesselVisit.ETA,
                ETD = vesselVisit.ETD,
                VisitStatus = vesselVisit.VisitStatus,
                RejectionReason = vesselVisit.RejectionReason,
                DecisionLogs = vesselVisit.DecisionLogs,
                CargoManifestLoading = vesselVisit.CargoManifestLoading,
                CargoManifestUnloading = vesselVisit.CargoManifestUnloading,
                VesselId = vesselVisit.VesselId,
                DockId = vesselVisit.DockId,
                StaffMembers = vesselVisit.StaffMembers,
                Resources = vesselVisit.Resources,
                ShippingAgentRepresentativeId = vesselVisit.ShippingAgentRepresentativeId
            };
        }

        public async Task<VesselVisitDto> DeleteAsync(VesselVisitId id)
        {
            var vesselVisit = await this._repo.GetByIdAsync(id);

            if (vesselVisit == null)
                return null;

            await this._unitOfWork.CommitAsync();

            return new VesselVisitDto
            {
                Id = vesselVisit.Id.AsGuid(),
                VisitId = vesselVisit.VisitId,
                ETA = vesselVisit.ETA,
                ETD = vesselVisit.ETD,
                VisitStatus = vesselVisit.VisitStatus,
                RejectionReason = vesselVisit.RejectionReason,
                DecisionLogs = vesselVisit.DecisionLogs,
                CargoManifestLoading = vesselVisit.CargoManifestLoading,
                CargoManifestUnloading = vesselVisit.CargoManifestUnloading,
                VesselId = vesselVisit.VesselId,
                DockId = vesselVisit.DockId,
                StaffMembers = vesselVisit.StaffMembers,
                Resources = vesselVisit.Resources,
                ShippingAgentRepresentativeId = vesselVisit.ShippingAgentRepresentativeId
            };
        }

        public async Task<List<VesselVisitDto>> SearchAsync(string visitId)
        {
            var allVesselVisits = await this._repo.GetAllAsync();

            var filtered = allVesselVisits;

            if (!string.IsNullOrWhiteSpace(visitId))
                filtered = filtered.FindAll(v => v.VisitId != null && v.VisitId.Contains(visitId, System.StringComparison.OrdinalIgnoreCase));

            return filtered.ConvertAll<VesselVisitDto>(v => new VesselVisitDto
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
                VesselId = v.VesselId,
                DockId = v.DockId,
                StaffMembers = v.StaffMembers,
                Resources = v.Resources,
                ShippingAgentRepresentativeId = v.ShippingAgentRepresentativeId
            });
        }
    }
}
