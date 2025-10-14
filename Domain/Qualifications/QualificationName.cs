using PortManagement.Domain.Shared;
using System.Text.RegularExpressions;

namespace PortManagement.Domain.Qualifications
{
    public class QualificationName : IValueObject
    {
        public string Value { get; private set; }

        public QualificationName(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Qualification name cannot be empty.");

                        // Remove espaços duplicados e normaliza
            value = Regex.Replace(value.Trim(), @"\s+", " ");    

                // Must contain at least 2 words
            if (value.Split(' ').Length < 2)
                throw new BusinessRuleValidationException("Qualification name must contain at least two words.");
            
            if (value.Length > 150)
                throw new BusinessRuleValidationException("Qualification name cannot exceed 150 characters.");

            Value = value.Trim();
        }

        public override string ToString() => Value;

        public override bool Equals(object obj)
        {
            return obj is QualificationName other && Value == other.Value;
        }

        public override int GetHashCode()
        {
            return Value?.GetHashCode() ?? 0;
        }
    }
}