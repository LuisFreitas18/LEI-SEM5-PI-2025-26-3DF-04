using System;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Docks;

namespace PortManagement.Domain.StorageAreas
{
    public class StorageArea : Entity<StorageAreaId>, IAggregateRoot
    {
        public string AreaId { get; private set; }
        public double MaxCapacityTEU { get; private set; }
        public double CurrentOccupancyTEU { get; private set; }
        public string Location { get; private set; }
        public StorageTypeEnum StorageType { get; private set; }

        // Navigation : StorageArea MANY-TO-MANY Docks
        public List<Dock> Docks { get; private set; }

        public StorageArea()
        {
            // for EF
            Docks = new List<Dock>();
        }

        public StorageArea(string areaId, double maxCapacityTEU, double currentOccupancyTEU, string location, StorageTypeEnum storageType, List<Dock> docks)
        {
            if (string.IsNullOrWhiteSpace(areaId))
                throw new ArgumentException("AreaId cannot be null or empty.");

            if (maxCapacityTEU <= 0)
                throw new ArgumentException("MaxCapacityTEU must be greater than zero.");

            if (!Enum.IsDefined(typeof(StorageTypeEnum), storageType))
                throw new ArgumentException("Invalid StorageType.");

            if (maxCapacityTEU <= 0)
                throw new ArgumentException("MaxCapacityTEU must be greater than zero.");

            if (this.CurrentOccupancyTEU > maxCapacityTEU)
                throw new BusinessRuleValidationException("CurrentOccupancyTEU cannot exceed MaxCapacityTEU.");

            if (string.IsNullOrWhiteSpace(location))
                throw new ArgumentException("Location cannot be null or empty.");    

            this.Id = new StorageAreaId(Guid.NewGuid());
            this.AreaId = areaId;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = currentOccupancyTEU;
            this.Location = location;
            this.StorageType = storageType;
            this.Docks = docks ?? new List<Dock>();
        }

        public void ChangeAreaId(string areaId)
        {
            if (string.IsNullOrWhiteSpace(areaId))
                throw new ArgumentException("AreaId cannot be null or empty.");

            this.AreaId = areaId;
        }

        public void ChangeLocation(string location)
        {
            if (string.IsNullOrWhiteSpace(location))
                throw new ArgumentException("Location cannot be null or empty.");

            this.Location = location;
        }

        public void ChangeMaxCapacityTEU(double maxCapacityTEU)
        {
            if (maxCapacityTEU <= 0)
                throw new ArgumentException("MaxCapacityTEU must be greater than zero.");

            if (this.CurrentOccupancyTEU > maxCapacityTEU)
                throw new BusinessRuleValidationException("CurrentOccupancyTEU cannot exceed MaxCapacityTEU.");

            this.MaxCapacityTEU = maxCapacityTEU;
        }

        public void ChangeCurrentOccupancyTEU(double currentOccupancyTEU)
        {
            if (currentOccupancyTEU < 0 || currentOccupancyTEU > this.MaxCapacityTEU)
                throw new BusinessRuleValidationException("CurrentOccupancyTEU must be between 0 and MaxCapacityTEU.");

            this.CurrentOccupancyTEU = currentOccupancyTEU;
        }

        public void ChangeStorageType(StorageTypeEnum storageType)
        {
            if (!Enum.IsDefined(typeof(StorageTypeEnum), storageType))
                throw new ArgumentException("Invalid StorageType.");

            this.StorageType = storageType;
        }

        public void ChangeDocks(List<Dock> docks)
        {
            if (docks == null)
                throw new ArgumentException("Docks list cannot be null.");

            this.Docks = docks;
        }

        public void AssignDock(Dock dock)
        {
            if (dock == null)
                throw new ArgumentException("Dock cannot be null.");

            if (this.Docks.Contains(dock))
                throw new BusinessRuleValidationException("Dock is already assigned to this StorageArea.");

            this.Docks.Add(dock);
        }

        public void RemoveDock(Dock dock)
        {
            if (dock == null)
                throw new ArgumentException("Dock cannot be null.");

            if (!this.Docks.Contains(dock))
                throw new BusinessRuleValidationException("Dock is not assigned to this StorageArea.");

            this.Docks.Remove(dock);
        }
    }
}