using System;
using PortManagement.Domain.Shared;
using Newtonsoft.Json;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public class ShippingAgentOrganizationId : EntityId
    {
        [JsonConstructor]
        public ShippingAgentOrganizationId(Guid value) : base(value) { }

        public ShippingAgentOrganizationId(string value) : base(value) { }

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