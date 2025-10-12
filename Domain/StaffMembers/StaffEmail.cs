using System.Text.RegularExpressions;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffEmail : IValueObject
    {
        public string Value { get; private set; }

        public StaffEmail(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Email cannot be empty.");

            if (!Regex.IsMatch(value, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
                throw new BusinessRuleValidationException("Invalid email format.");

            Value = value.Trim();
        }

        public override string ToString() => Value;
    }
}
