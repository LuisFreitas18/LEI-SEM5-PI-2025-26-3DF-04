using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class VesselType : Entity<VesselTypeId>, IAggregateRoot
    {

        public string VesselTypeName { get; private set; }
        public string VesselTypeDescription { get; private set; }
        public double VesselCapacityTEU { get; private set; }
        public OperationalConstraints OperationalConstraints { get; private set; }


        public VesselType()
        {
            // For ORM
        }

        public VesselType(string vesselTypeName, string vesselTypeDescription, double vesselCapacityTEU, OperationalConstraints operationalConstraints)
        {
            this.Id = new VesselTypeId(Guid.NewGuid());
            this.VesselTypeName = vesselTypeName;
            this.VesselTypeDescription = vesselTypeDescription;
            this.VesselCapacityTEU = vesselCapacityTEU;
            this.OperationalConstraints = operationalConstraints;
        }

        public void ChangeVesselTypeName(string vesselTypeName)
        {
            this.VesselTypeName = vesselTypeName;
        }
        public void ChangeVesselTypeDescription(string vesselTypeDescription)
        {
            this.VesselTypeDescription = vesselTypeDescription;
        }
        public void ChangeVesselCapacityTEU(double vesselCapacityTEU)
        {
            this.VesselCapacityTEU = vesselCapacityTEU;
        }
        public void ChangeOperationalConstraints(OperationalConstraints operationalConstraints)
        {
            this.OperationalConstraints = operationalConstraints;
        }

    }
}