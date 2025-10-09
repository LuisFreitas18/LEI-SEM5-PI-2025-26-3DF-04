using System;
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

        public Dock()
        {
            // For ORM
        }

        public Dock(string dockName, string dockLocation, double length, double depth, double maxDraft)
        {
            this.Id = new DockId(Guid.NewGuid());
            this.DockName = dockName;
            this.DockLocation = dockLocation;
            this.Length = length;
            this.Depth = depth;
            this.MaxDraft = maxDraft;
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
    }
}
