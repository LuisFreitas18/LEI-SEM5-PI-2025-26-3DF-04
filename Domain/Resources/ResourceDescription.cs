using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class ResourceDescription : IValueObject
    {
        public string Value { get; private set; }

        public ResourceDescription(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Resource description cannot be empty.");
            
            if (value.Length > 500)
                throw new BusinessRuleValidationException("Resource description cannot exceed 500 characters.");

            Value = value.Trim();
        }

        public override string ToString() => Value;

        public override bool Equals(object obj)
        {
            return obj is ResourceDescription other && Value == other.Value;
        }

        public override int GetHashCode()
        {
            return Value?.GetHashCode() ?? 0;
        }
    }
}