using System;
using PortManagement.Domain.Shared;
using Newtonsoft.Json;

namespace PortManagement.Domain.PrivacyPolicies
{
    public class PrivacyPolicyId : EntityId
    {
        [JsonConstructor]
        public PrivacyPolicyId(Guid value) : base(value)
        {
        }

        public PrivacyPolicyId(string value) : base(value)
        {
        }

        override
        protected Object createFromString(string text)
        {
            return new Guid(text);
        }

        override
        public string AsString()
        {
            Guid obj = (Guid)base.ObjValue;
            return obj.ToString();
        }

        public Guid AsGuid()
        {
            return (Guid)base.ObjValue;
        }
    }
}
