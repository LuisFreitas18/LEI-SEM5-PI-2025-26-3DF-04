using System;

namespace PortManagement.Domain.ShippingAgents.Representatives
{
    public class CredentialReference
    {
        public string CitizenId { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }

        public CredentialReference(string citizenId, string nationality, string email, string phoneNumber)
        {
            if (string.IsNullOrWhiteSpace(citizenId)) 
                throw new ArgumentException("Citizen ID is required", nameof(citizenId));
            if (string.IsNullOrWhiteSpace(nationality)) 
                throw new ArgumentException("Nationality is required", nameof(nationality));
            if (string.IsNullOrWhiteSpace(email)) 
                throw new ArgumentException("Email is required", nameof(email));
            if (string.IsNullOrWhiteSpace(phoneNumber)) 
                throw new ArgumentException("Phone number is required", nameof(phoneNumber));

            CitizenId = citizenId;
            Nationality = nationality;
            Email = email;
            PhoneNumber = phoneNumber;
        }

        public override bool Equals(object obj)
        {
            if (obj is not CredentialReference other) return false;
            return CitizenId == other.CitizenId &&
                   Nationality == other.Nationality &&
                   Email == other.Email &&
                   PhoneNumber == other.PhoneNumber;
        }

        public override int GetHashCode()
        {
            return HashCode.Combine(CitizenId, Nationality, Email, PhoneNumber);
        }
    }
}