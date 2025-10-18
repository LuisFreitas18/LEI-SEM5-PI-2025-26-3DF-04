using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Resources
{
    public class ResourceCapacity : IValueObject
    {
        public double? CraneContainersPerHour { get; private set; }
        public double? TruckContainersPerTrip { get; private set; }
        public double? TruckAverageSpeedPerHour { get; private set; }

        public ResourceCapacity(double? craneContainersPerHour = null, 
                               double? truckContainersPerTrip = null, 
                               double? truckAverageSpeedPerHour = null)
        {
            // Validar apenas se os valores fornecidos são válidos
            if (craneContainersPerHour.HasValue && craneContainersPerHour.Value <= 0)
                throw new BusinessRuleValidationException("Crane capacity must be positive.");

            if (truckContainersPerTrip.HasValue && truckContainersPerTrip.Value <= 0)
                throw new BusinessRuleValidationException("Truck containers per trip must be positive.");

            if (truckAverageSpeedPerHour.HasValue && truckAverageSpeedPerHour.Value <= 0)
                throw new BusinessRuleValidationException("Truck average speed must be positive.");

            CraneContainersPerHour = craneContainersPerHour;
            TruckContainersPerTrip = truckContainersPerTrip;
            TruckAverageSpeedPerHour = truckAverageSpeedPerHour;
        }

        // For EF Core
        protected ResourceCapacity() { }

        // ✅ VALIDAÇÃO CONTEXTUAL CORRIGIDA
        public void ValidateForResourceType(ResourceType resourceType)
        {
            if (resourceType.IsMovable)
            {
                // Resources móveis
                if (resourceType.MovableType == MovableResourceType.Truck) // = 1
                {
                    if (!TruckContainersPerTrip.HasValue)
                        throw new BusinessRuleValidationException("Truck capacity (containers/trip) is required.");
                    if (!TruckAverageSpeedPerHour.HasValue)
                        throw new BusinessRuleValidationException("Truck average speed is required.");
                }
                else if (resourceType.MovableType == MovableResourceType.YardCrane) // = 0
                {
                    if (!CraneContainersPerHour.HasValue)
                        throw new BusinessRuleValidationException("Yard Crane capacity (containers/hour) is required.");
                }
                // Futuros types móveis (Forklift, etc.) podem não ter capacidades obrigatórias
            }
            else
            {
                // Resources estáticos (todas as gruas imóveis)
                if (resourceType.StaticType == StaticResourceType.STS_Crane) // = 0
                {
                    if (!CraneContainersPerHour.HasValue)
                        throw new BusinessRuleValidationException("STS Crane capacity (containers/hour) is required.");
                }
                // Futuros static types podem ter validações diferentes
            }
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
            return System.HashCode.Combine(CraneContainersPerHour, TruckContainersPerTrip, TruckAverageSpeedPerHour);
        }
    }
}