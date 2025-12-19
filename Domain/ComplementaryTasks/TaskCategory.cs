using System;

namespace PortManagement.Domain.ComplementaryTasks
{
    public class TaskCategory
    {
        public string Name { get; private set; }
        public string Description { get; private set; }

        // EF constructor
        protected TaskCategory()
        {
        }

        public TaskCategory(string name, string description = null)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new ArgumentException("Task category name is required", nameof(name));

            if (name.Length > 100)
                throw new ArgumentException("Task category name must not exceed 100 characters", nameof(name));

            Name = name;
            Description = description;
        }

        public void Validate()
        {
            if (string.IsNullOrWhiteSpace(Name))
                throw new ArgumentException("Task category name is required");
        }
    }
}
