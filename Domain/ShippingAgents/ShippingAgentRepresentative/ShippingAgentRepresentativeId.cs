using System;
using PortManagement.Domain.Shared;
using Newtonsoft.Json;

namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class ShippingAgentRepresentativeId : EntityId
    {
        [JsonConstructor]
        public ShippingAgentRepresentativeId(Guid value) : base(value) { }

        public ShippingAgentRepresentativeId(string value) : base(value) { }

        protected override object createFromString(string text)
        {
            return new Guid(text);
        }

        public override string AsString()
        {
            return ((Guid)base.ObjValue).ToString();
        }

        public Guid AsGuid()
        {
            return (Guid)base.ObjValue;
        }
    }
}