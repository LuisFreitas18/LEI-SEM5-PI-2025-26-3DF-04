using PortManagement.Domain.Shared;
using System;

namespace PortManagement.Domain.Qualifications
{
    public class Qualification : Entity<QualificationCode>, IAggregateRoot
    {
        public Guid InternalId { get; private set; }
        public string Code { get; private set; }
        public QualificationName Name { get; private set; }

        public Qualification()
        {
            // For EF
            this.InternalId = Guid.NewGuid();
        }

        public Qualification(string code, QualificationName name)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Qualification code cannot be empty.");
            
            if (name == null)
                throw new BusinessRuleValidationException("Qualification name is required.");

            var normalizedCode = ValidateAndNormalizeCode(code);
            
            this.InternalId = Guid.NewGuid();
            this.Id = new QualificationCode(normalizedCode);
            this.Code = normalizedCode;
            this.Name = name;
        }

        public void UpdateName(QualificationName name)
        {
            this.Name = name ?? throw new BusinessRuleValidationException("Qualification name is required.");
        }

        public void UpdateCode(string code)
        {
            var normalizedCode = ValidateAndNormalizeCode(code);
            this.Code = normalizedCode;
            this.Id = new QualificationCode(normalizedCode);
        }

        private static string ValidateAndNormalizeCode(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Qualification code cannot be empty.");
            
            if (code.Length > 15)
                throw new BusinessRuleValidationException("Qualification code cannot exceed 15 characters.");

            // Validação alfanumérica
            if (!System.Text.RegularExpressions.Regex.IsMatch(code, @"^[A-Za-z0-9_-]+$"))
                throw new BusinessRuleValidationException("Qualification code must contain only letters, numbers, underscores, and hyphens.");

            return code.Trim().ToUpper();
        }
    }
}