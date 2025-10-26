namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class ShippingAgentRepresentativeDto
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string CitizenId { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public bool Active { get; set; }
    }
}