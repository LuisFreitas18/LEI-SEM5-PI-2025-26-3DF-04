using System;
using PortManagement.Domain.Shared;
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

        public CargoManifest CargoManifestLoading { get; private set; } // 0..1
        public CargoManifest CargoManifestUnloading { get; private set; } // 0..1

        public VesselVisit()
        {
            // For EF
        }

        public VesselVisit(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus,
                           CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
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

            this.Id = new VesselVisitId(Guid.NewGuid());
            this.VisitId = visitId;
            this.ETA = eta;
            this.ETD = etd;
            this.VisitStatus = visitStatus;
            this.CargoManifestLoading = cargoManifestLoading;
            this.CargoManifestUnloading = cargoManifestUnloading;
            this.RejectionReason = rejectionReason;
        }

        public void ChangeVisitId(string visitId)
        {
            if (string.IsNullOrWhiteSpace(visitId))
                throw new ArgumentException("Visit ID is required");

            this.VisitId = visitId;
        }

        public void ChangeVisitStatus(VisitStatusEnum visitStatus, string rejectionReason)
        {
            if (!Enum.IsDefined(typeof(VisitStatusEnum), visitStatus))
                throw new ArgumentException("Invalid VisitStatus.");

            this.VisitStatus = visitStatus;

            if (visitStatus != VisitStatusEnum.Rejected)
                this.RejectionReason = null;
            else
                this.RejectionReason = rejectionReason;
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
    }
}