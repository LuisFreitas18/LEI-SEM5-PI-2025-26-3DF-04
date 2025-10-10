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
            if (string.IsNullOrWhiteSpace(vesselTypeName))
                throw new ArgumentException("Vessel type name is required");
            
            if (vesselCapacityTEU <= 0)
                throw new ArgumentException("Vessel capacity in TEU must be greater than zero");

            if (operationalConstraints == null)
                throw new ArgumentException("Operational constraints are required");

            operationalConstraints.Validate();

            this.Id = new VesselTypeId(Guid.NewGuid());
            this.VesselTypeName = vesselTypeName;
            this.VesselTypeDescription = vesselTypeDescription;
            this.VesselCapacityTEU = vesselCapacityTEU;
            this.OperationalConstraints = operationalConstraints;
        }

        public void ChangeVesselTypeName(string vesselTypeName)
        {
            if (string.IsNullOrWhiteSpace(vesselTypeName))
                throw new BusinessRuleValidationException("VesselTypeName is required and cannot be empty.");
                
            this.VesselTypeName = vesselTypeName;
        }

        public void ChangeVesselTypeDescription(string vesselTypeDescription)
        {
            this.VesselTypeDescription = vesselTypeDescription;
        }

        public void ChangeVesselCapacityTEU(double vesselCapacityTEU)
        {
            if (vesselCapacityTEU <= 0)
                throw new BusinessRuleValidationException("VesselCapacityTEU must be greater than zero.");
                
            this.VesselCapacityTEU = vesselCapacityTEU;
        }

        public void ChangeOperationalConstraints(OperationalConstraints operationalConstraints)
        {
            if (operationalConstraints == null)
                throw new BusinessRuleValidationException("OperationalConstraints is required.");

            operationalConstraints.Validate();
            
            this.OperationalConstraints = operationalConstraints;
        }

    }
}