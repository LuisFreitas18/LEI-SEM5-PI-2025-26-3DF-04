using System;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Resources;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class VesselVisit : Entity<VesselVisitId>, IAggregateRoot
    {
        public string VisitId { get; private set; }
        public DateTime ETA { get; private set; } // Expected Arrival Time
        public DateTime ETD { get; private set; } // Expected Departure Time
        public VisitStatusEnum VisitStatus { get; private set; }
        public string RejectionReason { get; private set; }

        public List<DecisionLog> DecisionLogs { get; private set; }

        public CargoManifest CargoManifestLoading { get; private set; } // 0..1
        public CargoManifest CargoManifestUnloading { get; private set; } // 0..1

        // Navigation : VesselVisits MANY-TO-ONE Vessel
        public Vessel Vessel { get; private set; }
        public VesselId VesselId { get; private set; }

        // Navigation : VesselVisits MANY-TO-ONE Docks
        public Dock Dock { get; private set; }
        public DockId DockId { get; private set; }

        // Navigation : VesselVisits MANY-TO-ONE ShippingAgentRepresentatives
        public ShippingAgentRepresentative ShippingAgentRepresentative { get; private set; }
        public ShippingAgentRepresentativeId ShippingAgentRepresentativeId { get; private set; }

        // Navigation : VesselVisits MANY-TO-MANY StaffMembers
        public List<StaffMember> StaffMembers { get; private set; }

        // Navigation : VesselVisits MANY-TO-MANY Resources
        public List<Resource> Resources { get; private set; }

        public DateTime CreatedAt { get; private set; }

        // SOFT DELETE  
        public bool IsDeleted { get; private set; }
        public DateTime? DeletedAt { get; private set; }

        public VesselVisit()
        {
            // For EF
            DecisionLogs = new List<DecisionLog>();
            StaffMembers = new List<StaffMember>();
            Resources = new List<Resource>();
            CreatedAt = DateTime.UtcNow;
            IsDeleted = false;
        }

        public VesselVisit(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus,
                           CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
                           VesselId vesselId, DockId dockId, ShippingAgentRepresentativeId shippingAgentRepresentativeId,
                           string rejectionReason = null)
        {
            if (string.IsNullOrWhiteSpace(visitId))
                throw new ArgumentException("Visit ID is required");

            if (eta >= etd)
                throw new ArgumentException("ETA must be earlier than ETD");

            if (!Enum.IsDefined(typeof(VisitStatusEnum), visitStatus))
                throw new ArgumentException("Invalid VisitStatus.");

            cargoManifestLoading?.Validate();
            cargoManifestUnloading?.Validate();

            if (visitStatus == VisitStatusEnum.Approved && dockId == null)
                throw new BusinessRuleValidationException("Dock must be assigned for Approved visits.");

            if (visitStatus == VisitStatusEnum.Rejected && string.IsNullOrWhiteSpace(rejectionReason))
                throw new BusinessRuleValidationException("RejectionReason must be provided for Rejected visits.");

            this.Id = new VesselVisitId(Guid.NewGuid());
            this.VisitId = visitId;
            this.ETA = eta;
            this.ETD = etd;
            this.VisitStatus = visitStatus;
            this.CargoManifestLoading = cargoManifestLoading;
            this.CargoManifestUnloading = cargoManifestUnloading;
            this.RejectionReason = rejectionReason;
            this.VesselId = vesselId;
            this.DockId = dockId;
            this.ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
            this.DecisionLogs = new List<DecisionLog>();
            this.StaffMembers = new List<StaffMember>();
            this.Resources = new List<Resource>();
            this.CreatedAt = DateTime.UtcNow;
            this.IsDeleted = false;
        }

        public void ChangeVisitId(string visitId)
        {
            if (string.IsNullOrWhiteSpace(visitId))
                throw new ArgumentException("Visit ID is required");

            this.VisitId = visitId;
        }

        public void ChangeETA(DateTime eta)
        {
            if (eta >= this.ETD)
                throw new ArgumentException("ETA must be earlier than ETD");

            this.ETA = eta;
        }

        public void ChangeETD(DateTime etd)
        {
            if (this.ETA >= etd)
                throw new ArgumentException("ETD must be later than ETA");

            this.ETD = etd;
        }

        public void ChangeRejectionReason(string rejectionReason)
        {
            if (this.VisitStatus != VisitStatusEnum.Rejected && !string.IsNullOrWhiteSpace(rejectionReason))
                throw new BusinessRuleValidationException("RejectionReason can only be set if VisitStatus is Rejected.");

            this.RejectionReason = rejectionReason;
        }

        public void ChangeVisitStatus(VisitStatusEnum visitStatus, string rejectionReason)
        {
            if (!Enum.IsDefined(typeof(VisitStatusEnum), visitStatus))
                throw new ArgumentException("Invalid VisitStatus.");

            if (visitStatus == VisitStatusEnum.Rejected)
            {
                if (string.IsNullOrWhiteSpace(rejectionReason))
                    throw new ArgumentException("RejectionReason is required for Rejected visits.");

                this.RejectionReason = rejectionReason;
            }
            else
            {
                this.RejectionReason = null;
            }

            this.VisitStatus = visitStatus;
        }

        public void AddDecisionLog(DecisionLog decisionLog)
        {
            decisionLog.Validate();
            this.DecisionLogs.Add(decisionLog);
        }

        public void ChangeDecisionLogs(List<DecisionLog> decisionLogs)
        {
            if (decisionLogs == null)
                throw new ArgumentNullException(nameof(decisionLogs));

            foreach (var log in decisionLogs)
                log.Validate();

            this.DecisionLogs = decisionLogs;
        }

        public void ChangeCargoManifestLoading(CargoManifest cargoManifestLoading)
        {
            cargoManifestLoading?.Validate();
            this.CargoManifestLoading = cargoManifestLoading;
        }

        public void ChangeCargoManifestUnloading(CargoManifest cargoManifestUnloading)
        {
            cargoManifestUnloading?.Validate();
            this.CargoManifestUnloading = cargoManifestUnloading;
        }

        public void AssignVessel(Vessel vessel)
        {
            this.Vessel = vessel ?? throw new ArgumentNullException(nameof(vessel));
            this.VesselId = vessel.Id;
        }

        public void AssignDock(Dock dock)
        {
            this.Dock = dock ?? throw new ArgumentNullException(nameof(dock));
            this.DockId = dock.Id;
        }

        public void AssignShippingAgentRepresentative(ShippingAgentRepresentative representative)
        {
            this.ShippingAgentRepresentative = representative ?? throw new ArgumentNullException(nameof(representative));
            this.ShippingAgentRepresentativeId = representative.Id;
        }

        public void AddStaffMember(StaffMember staffMember)
        {
            if (staffMember == null)
                throw new ArgumentNullException(nameof(staffMember));

            if (!this.StaffMembers.Contains(staffMember))
                this.StaffMembers.Add(staffMember);
        }

        public void RemoveStaffMember(StaffMember staffMember)
        {
            if (staffMember == null)
                throw new ArgumentNullException(nameof(staffMember));

            if (this.StaffMembers.Contains(staffMember))
                this.StaffMembers.Remove(staffMember);
        }

        public void ChangeStaffMembers(List<StaffMember> staffMembers)
        {
            if (staffMembers == null)
                throw new ArgumentNullException(nameof(staffMembers));

            this.StaffMembers = staffMembers;
        }

        public void AddResource(Resource resource)
        {
            if (resource == null)
                throw new ArgumentNullException(nameof(resource));

            if (!this.Resources.Contains(resource))
                this.Resources.Add(resource);
        }

        public void RemoveResource(Resource resource)
        {
            if (resource == null)
                throw new ArgumentNullException(nameof(resource));

            if (this.Resources.Contains(resource))
                this.Resources.Remove(resource);
        }

        public void ChangeResources(List<Resource> resources)
        {
            if (resources == null)
                throw new ArgumentNullException(nameof(resources));

            this.Resources = resources;
        }

        public void SoftDelete()
        {
            if (this.IsDeleted)
                throw new BusinessRuleValidationException("Vessel visit is already deleted.");

            this.IsDeleted = true;
            this.DeletedAt = DateTime.UtcNow;
        }

        public void Restore()
        {
            if (!this.IsDeleted)
                throw new BusinessRuleValidationException("Vessel visit is not deleted.");

            this.IsDeleted = false;
            this.DeletedAt = null;
        }
    }
}