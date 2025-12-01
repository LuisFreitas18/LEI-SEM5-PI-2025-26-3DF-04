using System;

namespace OEM.Domain.Shared
{
    /// <summary>
    /// Exception thrown when a business rule is violated
    /// </summary>
    public class BusinessRuleValidationException : Exception
    {
        public BusinessRuleValidationException()
        {
        }

        public BusinessRuleValidationException(string message)
            : base(message)
        {
        }

        public BusinessRuleValidationException(string message, Exception innerException)
            : base(message, innerException)
        {
        }
    }
}
