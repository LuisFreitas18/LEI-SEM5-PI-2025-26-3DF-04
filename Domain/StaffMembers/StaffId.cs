using System;
using PortManagement.Domain.Shared;
using Newtonsoft.Json;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffId : EntityId
    {

        [JsonConstructor]
        public StaffId(Guid value) : base(value)
        {
        }
        public StaffId(string value) : base(value)
        {
        }

        override
        protected  Object createFromString(String text){
            return new Guid(text);
        }

        override
        public String AsString(){
            Guid obj = (Guid) base.ObjValue;
            return obj.ToString();
        }
        
       
        public Guid AsGuid(){
            return (Guid) base.ObjValue;
        }
    }
}
