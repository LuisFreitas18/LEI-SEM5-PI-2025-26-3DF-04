using System;

namespace PortManagement.Domain.ComplementaryTasks
{
    public class UpdateComplementaryTaskDto
    {
        public string CategoryName { get; set; }
        public string CategoryDescription { get; set; }
        public string ResponsibleTeam { get; set; }
        public DateTime? StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public bool? SuspendsCargoOperations { get; set; }
        public ComplementaryTaskStatus? Status { get; set; }
    }
}
