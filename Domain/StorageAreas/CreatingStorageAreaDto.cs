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
        public string Location { get; set; }
        public StorageTypeEnum StorageType { get; set; }

        public CreatingStorageAreaDto()
        {
        }

        public CreatingStorageAreaDto(string areaId, double maxCapacityTEU, double currentOccupancyTEU, string location, StorageTypeEnum storageType)
        {
            this.AreaId = areaId;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = currentOccupancyTEU;
            this.Location = location;
            this.StorageType = storageType;
        }
    }
}