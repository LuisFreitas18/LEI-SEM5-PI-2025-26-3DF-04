using System.Collections.Generic;

namespace PortManagement.Domain.Users
{
    public class UserDto
    {
        public string Id { get; set; }
        public string UserId { get; set; }
        public string Email { get; set; }
        public string Name { get; set; }
        public List<string> Roles { get; set; }
        public string Status { get; set; }
        public string ActivationLink { get; set; }
    }
}
