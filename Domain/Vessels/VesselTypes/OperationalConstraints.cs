using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class OperationalConstraints
    {
        public int MaxRows { get; private set; }
        public int MaxBays { get; private set; }
        public int MaxTiers { get; private set; }

        public OperationalConstraints(int maxRows, int maxBays, int maxTiers)
        {
            this.MaxRows = maxRows;
            this.MaxBays = maxBays;
            this.MaxTiers = maxTiers;
        }

        public void ChangeMaxRows(int maxRows)
        {
            this.MaxRows = maxRows;
        }
        public void ChangeMaxBays(int maxBays)
        {
            this.MaxBays = maxBays;
        }
        public void ChangeMaxTiers(int maxTiers)
        {
            this.MaxTiers = maxTiers;
        }
    }
}