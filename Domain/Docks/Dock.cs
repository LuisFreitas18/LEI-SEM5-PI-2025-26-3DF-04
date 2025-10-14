using System;
using System.Collections.Generic;
/* using PortManagement.Domain.StorageAreas; */
using PortManagement.Domain.Shared;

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
        //public List<StorageArea> StorageAreas { get; private set; }

        public Dock()
        {
            // For EF
            /* StorageAreas = new List<StorageArea>(); */
        }

        public Dock(string dockName, string dockLocation, double length, double depth, double maxDraft) //Falta isto ,  List<StorageArea> storageAreas
        {
            this.Id = new DockId(Guid.NewGuid());
            this.DockName = dockName;
            this.DockLocation = dockLocation;
            this.Length = length;
            this.Depth = depth;
            this.MaxDraft = maxDraft;
            /* this.StorageAreas = storageAreas ?? new List<StorageArea>(); */
        }

        public void ChangeDockName(string dockName)
        {
            this.DockName = dockName;
        }

        public void ChangeDockLocation(string dockLocation)
        {
            this.DockLocation = dockLocation;
        }

        public void ChangeLength(double length)
        {
            this.Length = length;
        }

        public void ChangeDepth(double depth)
        {
            this.Depth = depth;
        }

        public void ChangeMaxDraft(double maxDraft)
        {
            this.MaxDraft = maxDraft;
        }

        /* public void ChangeStorageAreas(List<StorageArea> storageAreas)
        {
            this.StorageAreas = storageAreas ?? new List<StorageArea>();
        }

        public void AddStorageArea(StorageArea storageArea)
        {
            if (storageArea == null)
                throw new ArgumentNullException(nameof(storageArea));

            if (!StorageAreas.Contains(storageArea))
            {
                StorageAreas.Add(storageArea);
            }
        }

        public void RemoveStorageArea(StorageArea storageArea)
        {
            if (storageArea == null)
                throw new ArgumentNullException(nameof(storageArea));

            if (StorageAreas.Contains(storageArea))
            {
                StorageAreas.Remove(storageArea);
            }
        } */
    }
}
