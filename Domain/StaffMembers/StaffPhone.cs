using System.Text.RegularExpressions;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffPhone : IValueObject
    {
        public string Value { get; private set; }

        public StaffPhone(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Phone cannot be empty.");

            if (!Regex.IsMatch(value, @"^[0-9]{9,15}$"))
                throw new BusinessRuleValidationException("Phone must contain between 9 and 15 digits.");

            Value = value;
        }

        public override string ToString() => Value;
    }
}
