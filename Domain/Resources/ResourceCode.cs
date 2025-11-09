using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class ResourceCode : IValueObject
    {
        public string Value { get; private set; }

        public ResourceCode(string value)
        {
            this.Value = ValidateAndNormalize(value);
        }

        private static string ValidateAndNormalize(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Resource code cannot be empty.");
            if (value.Length > 20)
                throw new BusinessRuleValidationException("Resource code cannot exceed 20 characters.");
            
            // Validação alfanumérica
            if (!System.Text.RegularExpressions.Regex.IsMatch(value, @"^[A-Za-z0-9_-]+$"))
                throw new BusinessRuleValidationException("Resource code must contain only letters, numbers, underscores, and hyphens.");
            
            return value.Trim().ToUpperInvariant();
        }

        public string AsString()
        {
            return Value;
        }

        public override string ToString() => Value;

        public override bool Equals(object obj)
        {
            if (obj == null || GetType() != obj.GetType())
                return false;

            var other = (ResourceCode)obj;
            return Value == other.Value;
        }

        public override int GetHashCode()
        {
            return Value.GetHashCode();
        }
    }
}