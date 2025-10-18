using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class SetupTime : IValueObject
    {
        public int Seconds { get; private set; }

        public SetupTime(int seconds)
        {
            if (seconds < 0)
                throw new BusinessRuleValidationException("Setup time cannot be negative.");

            Seconds = seconds;
        }

        // For EF Core
        protected SetupTime() { }

        public string GetFormattedTime()
        {
            if (Seconds < 60)
                return $"{Seconds} seconds";
            
            if (Seconds < 3600)
                return $"{Seconds / 60} minutes {Seconds % 60} seconds";
            
            var hours = Seconds / 3600;
            var minutes = (Seconds % 3600) / 60;
            var seconds = Seconds % 60;
            
            return $"{hours}h {minutes}m {seconds}s";
        }

        public override string ToString() => GetFormattedTime();

        public override bool Equals(object obj)
        {
            return obj is SetupTime other && Seconds == other.Seconds;
        }

        public override int GetHashCode()
        {
            return Seconds.GetHashCode();
        }
    }
}