using System;

namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class RepresentativeName
    {
        public string Value { get; set; }

        public RepresentativeName(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("Representative name is required.", nameof(value));

            Value = value.Trim();
        }

        public override bool Equals(object obj)
        {
            return obj is RepresentativeName other && Value == other.Value;
        }

        public override int GetHashCode()
        {
            return HashCode.Combine(Value);
        }

        public override string ToString()
        {
            return Value;
        }
    }
}