using System;
using Newtonsoft.Json;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class OperationalConstraints
    {
        public int MaxRows { get; private set; }
        public int MaxBays { get; private set; }
        public int MaxTiers { get; private set; }

        [JsonConstructor]
        public OperationalConstraints(int maxRows, int maxBays, int maxTiers)
        {
            this.MaxRows = maxRows;
            this.MaxBays = maxBays;
            this.MaxTiers = maxTiers;
        }

        protected OperationalConstraints() { }

        public void Validate()
        {
            if (MaxRows <= 0)
                throw new ArgumentException($"MaxRows must be greater than zero. Received: {MaxRows}");

            if (MaxBays <= 0)
                throw new ArgumentException($"MaxBays must be greater than zero. Received: {MaxBays}");

            if (MaxTiers <= 0)
                throw new ArgumentException($"MaxTiers must be greater than zero. Received: {MaxTiers}");
        }

        public void ChangeMaxRows(int maxRows)
        {
            if (maxRows <= 0)
                throw new ArgumentException("MaxRows must be greater than zero.");

            this.MaxRows = maxRows;
        }
        public void ChangeMaxBays(int maxBays)
        {
            if (maxBays <= 0)
                throw new ArgumentException("MaxBays must be greater than zero.");

            this.MaxBays = maxBays;
        }
        public void ChangeMaxTiers(int maxTiers)
        {
            if (maxTiers <= 0)
                throw new ArgumentException("MaxTiers must be greater than zero.");

            this.MaxTiers = maxTiers;
        }
    }
}