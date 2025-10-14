using System;
using System.Collections.Generic;
using PortManagement.Domain.Docks;

namespace PortManagement.Domain.StorageAreas
{
    public class CreatingStorageAreaDto
    {
        public string AreaId { get; set; }
        public double MaxCapacityTEU { get; set; }
        public double CurrentOccupancyTEU { get; set; }
        public StorageTypeEnum StorageType { get; set; }

        public CreatingStorageAreaDto(string areaId, double maxCapacityTEU, double currentOccupancyTEU, StorageTypeEnum storageType)
        {
            this.AreaId = areaId;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = currentOccupancyTEU;
            this.StorageType = storageType;
        }
    }
}