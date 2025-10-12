using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffId : EntityId
    {
        public StaffId(string value) : base(value) { }

        protected override object createFromString(string text)
        {
            return text.Trim();
        }

        public override string AsString() => (string)ObjValue;
    }
}
