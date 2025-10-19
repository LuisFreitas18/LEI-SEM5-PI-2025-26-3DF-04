using System;
using System.Collections.Generic;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Domain.Docks
{
    public class CreatingDockDto
    {
        public string DockName { get; set; }
        public string DockLocation { get; set; }
        public double Length { get; set; }
        public double Depth { get; set; }
        public double MaxDraft { get; set; }
        public List<Guid> StorageAreas { get; set; }
        public List<Guid> VesselTypes { get; set; }
        public CreatingDockDto()
        {
            StorageAreas = new List<Guid>();
            VesselTypes = new List<Guid>();
        }
        public CreatingDockDto(string dockName, string dockLocation, double length, double depth, double maxDraft, List<Guid> storageAreas, List<Guid> vesselTypes)
        {
            DockName = dockName;
            DockLocation = dockLocation;
            Length = length;
            Depth = depth;
            MaxDraft = maxDraft;
            StorageAreas = storageAreas ?? new List<Guid>();
            VesselTypes = vesselTypes ?? new List<Guid>();
        }
    }
}