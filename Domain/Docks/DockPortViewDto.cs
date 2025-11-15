using System;
using System.Collections.Generic;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.Docks
{
    public class DockPortViewDto
    {
        public Guid Id { get; set; }
        public string DockName { get; set; }
        public string DockLocation { get; set; }
        public double Length { get; set; }
        public double Depth { get; set; }
        public double MaxDraft { get; set; }

        public List<StorageAreaDto> StorageAreas { get; set; }
        
        public List<VesselTypeDto> VesselTypes { get; set; }

        public List<ResourceDto> FixedResources { get; set; }

        public List<VesselVisitDto> VesselVisits { get; set; }

        public DockPortViewDto()
        {
            StorageAreas = new List<StorageAreaDto>();
            VesselTypes = new List<VesselTypeDto>();
            FixedResources = new List<ResourceDto>();
            VesselVisits = new List<VesselVisitDto>();
        }
    }
}