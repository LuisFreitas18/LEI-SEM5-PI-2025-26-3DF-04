using System;
using PortManagement.Domain.Shared;
using Newtonsoft.Json;

namespace PortManagement.Domain.DataRights
{
    public class DataRightsRequestId : EntityId
    {
        [JsonConstructor]
        public DataRightsRequestId(Guid value) : base(value)
        {
        }

        public DataRightsRequestId(String value) : base(value)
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
            Guid obj = (Guid)base.ObjValue;
            return obj.ToString();
        }
        
        public Guid AsGuid()
        {
            return (Guid)base.ObjValue;
        }
    }
}
