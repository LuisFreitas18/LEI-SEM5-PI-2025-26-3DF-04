using System;
using PortManagement.Domain.Shared;
using Newtonsoft.Json;

namespace PortManagement.Domain.Resources
{
    public class ResourceId : EntityId
    {
        [JsonConstructor]
        public ResourceId(Guid value) : base(value)
        {
        }

        public ResourceId(String value) : base(value)
        {
        }

        override
        protected Object createFromString(String text)
        {
            return new Guid(text);
        }

        override
        public String AsString()
        {
            Guid obj = (Guid) base.ObjValue;
            return obj.ToString();
        }

        public Guid AsGuid()
        {
            return (Guid) base.ObjValue;
        }
    }
}
