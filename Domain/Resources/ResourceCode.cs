using System;
using Newtonsoft.Json;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class ResourceCode : EntityId
    {

        [JsonConstructor]
        public ResourceCode(Guid value) : base(value)
        {
        }
        public ResourceCode(string value) : base(ValidateAndNormalize(value))
        {
        }

        private static string ValidateAndNormalize(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Resource code cannot be empty.");
            if (value.Length > 15)
                throw new BusinessRuleValidationException("Resource code cannot exceed 20 characters.");
            
            // Validação alfanumérica
            if (!System.Text.RegularExpressions.Regex.IsMatch(value, @"^[A-Za-z0-9_-]+$"))
                throw new BusinessRuleValidationException("Resource code must contain only letters, numbers, underscores, and hyphens.");
            
            return value.Trim().ToUpperInvariant();
        }

        protected override object createFromString(string text)
        {
            return ValidateAndNormalize(text);
        }

        public override string AsString()
        {
            return (string)ObjValue;
        }

        public override string ToString() => Value;
    }
}