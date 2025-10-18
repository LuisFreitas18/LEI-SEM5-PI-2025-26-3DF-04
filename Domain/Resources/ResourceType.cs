using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class ResourceType : IValueObject
    {
        public bool IsMovable { get; private set; }
        public MovableResourceType? MovableType { get; private set; }
        public StaticResourceType? StaticType { get; private set; }

        protected ResourceType() { }

        public ResourceType(MovableResourceType movableType)
        {
            IsMovable = true;
            MovableType = movableType;
            StaticType = null;
        }

        public ResourceType(StaticResourceType staticType)
        {
            IsMovable = false;
            MovableType = null;
            StaticType = staticType;
        }

        public string GetTypeName()
        {
            return IsMovable ? MovableType.ToString() : StaticType.ToString();
        }

        public override string ToString() => GetTypeName();

        public override bool Equals(object obj)
        {
            return obj is ResourceType other && 
                   IsMovable == other.IsMovable &&
                   MovableType == other.MovableType &&
                   StaticType == other.StaticType;
        }

        public override int GetHashCode()
        {
            return (IsMovable, MovableType, StaticType).GetHashCode();
        }
    }
}