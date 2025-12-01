using System;

namespace OEM.Domain.Shared
{
    /// <summary>
    /// Base class for strongly-typed entity IDs
    /// </summary>
    public abstract class EntityId : IEquatable<EntityId>, IComparable<EntityId>
    {
        public Guid Value { get; protected set; }

        protected EntityId(Guid value)
        {
            if (value == Guid.Empty)
                throw new BusinessRuleValidationException("Entity ID cannot be empty.");
            
            this.Value = value;
        }

        protected EntityId(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new BusinessRuleValidationException("Entity ID cannot be empty.");

            if (!Guid.TryParse(value, out var guid))
                throw new BusinessRuleValidationException($"Invalid GUID format: {value}");

            this.Value = guid;
        }

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            return Value == ((EntityId)obj).Value;
        }

        public bool Equals(EntityId other)
        {
            return other != null && Value == other.Value;
        }

        public override int GetHashCode()
        {
            return Value.GetHashCode();
        }

        public int CompareTo(EntityId other)
        {
            return other == null ? 1 : Value.CompareTo(other.Value);
        }

        public override string ToString()
        {
            return Value.ToString();
        }

        public string AsString()
        {
            return Value.ToString();
        }

        public Guid AsGuid()
        {
            return Value;
        }
    }
}
