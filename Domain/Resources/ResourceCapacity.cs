using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class ResourceCapacity : IValueObject
    {
        public double? CraneContainersPerHour { get; private set; }
        public double? TruckContainersPerTrip { get; private set; }
        public double? TruckAverageSpeedPerHour { get; private set; }

        // For EF Core
        protected ResourceCapacity() { }

        // Para Crane (STS_Crane, YardCrane)
        public static ResourceCapacity ForCrane(double containersPerHour)
        {
            if (containersPerHour <= 0)
                throw new BusinessRuleValidationException("Crane containers per hour must be greater than zero.");

            return new ResourceCapacity
            {
                CraneContainersPerHour = containersPerHour
            };
        }

        // Para Truck
        public static ResourceCapacity ForTruck(double containersPerTrip, double averageSpeedPerHour)
        {
            if (containersPerTrip <= 0)
                throw new BusinessRuleValidationException("Truck containers per trip must be greater than zero.");
            if (averageSpeedPerHour <= 0)
                throw new BusinessRuleValidationException("Truck average speed per hour must be greater than zero.");

            return new ResourceCapacity
            {
                TruckContainersPerTrip = containersPerTrip,
                TruckAverageSpeedPerHour = averageSpeedPerHour
            };
        }

        public override string ToString()
        {
            if (CraneContainersPerHour.HasValue)
                return $"Crane: {CraneContainersPerHour} containers/hour";
            
            if (TruckContainersPerTrip.HasValue && TruckAverageSpeedPerHour.HasValue)
                return $"Truck: {TruckContainersPerTrip} containers/trip, {TruckAverageSpeedPerHour} km/h";

            return "No capacity defined";
        }

        public override bool Equals(object obj)
        {
            return obj is ResourceCapacity other &&
                   CraneContainersPerHour == other.CraneContainersPerHour &&
                   TruckContainersPerTrip == other.TruckContainersPerTrip &&
                   TruckAverageSpeedPerHour == other.TruckAverageSpeedPerHour;
        }

        public override int GetHashCode()
        {
            return (CraneContainersPerHour, TruckContainersPerTrip, TruckAverageSpeedPerHour).GetHashCode();
        }
    }
}