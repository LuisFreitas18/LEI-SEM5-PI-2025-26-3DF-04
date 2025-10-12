using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class ShortName : IValueObject
    {
        public string Value { get; private set; }

        public ShortName(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Short name cannot be empty.");
            if (value.Length > 50)
                throw new BusinessRuleValidationException("Short name too long.");

            Value = value.Trim();
        }

        public override string ToString() => Value;
    }
}
