using System;
using System.Collections.Generic;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.Docks
{
    public class Dock : Entity<DockId>, IAggregateRoot
    {

        public string DockName { get; private set; }

        public string DockLocation { get; private set; }

        public double Length { get; private set; }

        public double Depth { get; private set; }

        public double MaxDraft { get; private set; }

        // Navigation : Docks MANY-TO-MANY StorageAreas
        public List<StorageArea> StorageAreas { get; private set; }

        // Navigation : Docks MANY-TO-MANY VesselTypes
        public List<VesselType> VesselTypes { get; private set; }

        // Navigation : Docks ONE-TO-MANY Resources (fixed resources like STS cranes)
        public List<Resource> FixedResources { get; private set; }
        
        // Navigation : Docks ONE-TO-MANY VesselVisits
        public List<VesselVisit> VesselVisits { get; private set; }

        public Dock()
        {
            // For EF
            StorageAreas = new List<StorageArea>(); 
            VesselTypes = new List<VesselType>();
            FixedResources = new List<Resource>();
            VesselVisits = new List<VesselVisit>();
        }

        public Dock(string dockName, string dockLocation, double length, double depth, double maxDraft, List<StorageArea> storageAreas, List<VesselType> vesselTypes, List<Resource> fixedResources)
        {
            if (string.IsNullOrWhiteSpace(dockName))
                throw new ArgumentException("DockName cannot be null or empty.");
            if (string.IsNullOrWhiteSpace(dockLocation))
                throw new ArgumentException("DockLocation cannot be null or empty.");
            if (length <= 0)
                throw new ArgumentException("Length must be greater than zero.");
            if (depth <= 0)
                throw new ArgumentException("Depth must be greater than zero.");
            if (maxDraft <= 0)
                throw new ArgumentException("MaxDraft must be greater than zero.");

            this.Id = new DockId(Guid.NewGuid());
            this.DockName = dockName;
            this.DockLocation = dockLocation;
            this.Length = length;
            this.Depth = depth;
            this.MaxDraft = maxDraft;
            this.StorageAreas = storageAreas ?? new List<StorageArea>();
            this.VesselTypes = vesselTypes ?? new List<VesselType>();
            this.FixedResources = fixedResources ?? new List<Resource>();
            this.VesselVisits = new List<VesselVisit>();

        }

        public void ChangeDockName(string dockName)
        {
            if (string.IsNullOrWhiteSpace(dockName))
                throw new ArgumentException("DockName cannot be null or empty.");

            this.DockName = dockName;
        }

        public void ChangeDockLocation(string dockLocation)
        {
            if (string.IsNullOrWhiteSpace(dockLocation))
                throw new ArgumentException("DockLocation cannot be null or empty.");

            this.DockLocation = dockLocation;
        }

        public void ChangeLength(double length)
        {
            if (length <= 0)
                throw new ArgumentException("Length must be greater than zero.");

            this.Length = length;
        }

        public void ChangeDepth(double depth)
        {
            if (depth <= 0)
                throw new ArgumentException("Depth must be greater than zero.");

            this.Depth = depth;
        }

        public void ChangeMaxDraft(double maxDraft)
        {
            if (maxDraft <= 0)
                throw new ArgumentException("MaxDraft must be greater than zero.");

            this.MaxDraft = maxDraft;
        }

        public void ChangeStorageAreas(List<StorageArea> storageAreas)
        {
            if (storageAreas == null)
                throw new ArgumentNullException(nameof(storageAreas));

            this.StorageAreas = storageAreas;   
        }

        public void AddStorageArea(StorageArea storageArea)
        {
            if (storageArea == null)
                throw new ArgumentException("StorageArea cannot be null.");  // Mudança para ArgumentException

            if (!StorageAreas.Contains(storageArea))
            {
                StorageAreas.Add(storageArea);
            }
            else
            {
                throw new BusinessRuleValidationException("Storage area is already associated with this Dock.");
            }
        }


        public void RemoveStorageArea(StorageArea storageArea)
        {
            if (storageArea == null)
                throw new ArgumentException("StorageArea cannot be null."); // Mudança de ArgumentNullException para ArgumentException

            if (StorageAreas.Contains(storageArea))
            {
                StorageAreas.Remove(storageArea);
            }
            else
            {
                throw new BusinessRuleValidationException("StorageArea is not associated with this Dock.");
            }
        }


        public void ChangeVesselTypes(List<VesselType> vesselTypes)
        {
            if (vesselTypes == null)
                throw new ArgumentNullException(nameof(vesselTypes));

            this.VesselTypes = vesselTypes;   
        }
        
    }
}
