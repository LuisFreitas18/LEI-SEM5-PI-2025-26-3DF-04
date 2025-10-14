using System;
using System.Collections.Generic;
using PortManagement.Domain.Docks;

namespace PortManagement.Domain.StorageAreas
{
    public class StorageAreaDto
    {
        public Guid Id { get; set; }
        public string AreaId { get; set; }
        public double MaxCapacityTEU { get; set; }
        public double CurrentOccupancyTEU { get; set; }
        public string Location { get; set; }
        public StorageTypeEnum StorageType { get; set; }
        public List<Dock> Docks { get; set; }
    }
}