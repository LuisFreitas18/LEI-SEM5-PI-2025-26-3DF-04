using System;
using System.Collections.Generic;
using PortManagement.Domain.Docks;

namespace PortManagement.Domain.StorageAreas
{
    public class CreatingStorageAreaWithDocksDto
    {
        public string AreaId { get; set; }
        public double MaxCapacityTEU { get; set; }
        public double CurrentOccupancyTEU { get; set; }
        public string Location { get; set; }
        public StorageTypeEnum StorageType { get; set; }

        public List<Guid> DockIds { get; set; } // List of Dock IDs to associate with the StorageArea

        public CreatingStorageAreaWithDocksDto()
        {
            DockIds = new List<Guid>();
        }

        public CreatingStorageAreaWithDocksDto(string areaId, double maxCapacityTEU, double currentOccupancyTEU, string location, StorageTypeEnum storageType, List<Guid> dockIds)
        {
            this.AreaId = areaId;
            this.MaxCapacityTEU = maxCapacityTEU;
            this.CurrentOccupancyTEU = currentOccupancyTEU;
            this.Location = location;
            this.StorageType = storageType;

            this.DockIds = dockIds ?? new List<Guid>();
        }
    }
}