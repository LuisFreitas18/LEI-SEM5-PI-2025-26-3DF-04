using System;

namespace OEM.Domain.Shared
{
    /// <summary>
    /// Base class for all entities with strongly-typed ID
    /// </summary>
    public abstract class Entity<TEntityId>
        where TEntityId : EntityId
    {
        public TEntityId Id { get; protected set; }

        protected Entity()
        {
        }

        protected Entity(TEntityId id)
        {
            if (id == null)
                throw new BusinessRuleValidationException("Entity ID cannot be null.");
            
            this.Id = id;
        }

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (Entity<TEntityId>)obj;
            return Id != null && Id.Equals(other.Id);
        }

        public override int GetHashCode()
        {
            return Id?.GetHashCode() ?? 0;
        }
    }
}
