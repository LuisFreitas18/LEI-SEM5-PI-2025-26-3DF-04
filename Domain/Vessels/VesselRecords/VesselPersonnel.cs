using System;
using Newtonsoft.Json;

namespace PortManagement.Domain.Vessels.VesselRecords
{
    public class VesselPersonnel
    {

        public string Name { get; private set; }
        public string Role { get; private set; }

        [JsonConstructor]
        public VesselPersonnel(string name, string role)
        {
            this.Name = name;
            this.Role = role;
        }

        protected VesselPersonnel() { }

        public void Validate()
        {
            if (string.IsNullOrWhiteSpace(Name))
                throw new ArgumentException("Name is required");
        }

        public void ChangeName(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new ArgumentException("Name is required");
            this.Name = name;
        }

        public void ChangeRole(string role)
        {
            this.Role = role;
        }
        
    }
}