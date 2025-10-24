namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class CreatingShippingAgentRepresentativeDto
    {
        public string Name { get; set; }
        public string CitizenId { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }

        public CreatingShippingAgentRepresentativeDto(string name, string citizenId, string nationality, string email, string phoneNumber)
        {
            this.Name = name;
            this.CitizenId = citizenId;
            this.Nationality = nationality;
            this.Email = email;
            this.PhoneNumber = phoneNumber;
        }
    }
}