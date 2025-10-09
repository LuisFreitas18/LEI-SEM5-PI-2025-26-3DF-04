using System;

namespace PortManagement.Domain.Docks
{
    public class CreatingDockDto
    {
        public string DockName { get; set; }
        public string DockLocation { get; set; }
        public double Length { get; set; }
        public double Depth { get; set; }
        public double MaxDraft { get; set; }

        public CreatingDockDto(string dockName, string dockLocation, double length, double depth, double maxDraft)
        {
            DockName = dockName;
            DockLocation = dockLocation;
            Length = length;
            Depth = depth;
            MaxDraft = maxDraft;
        }
    }
}