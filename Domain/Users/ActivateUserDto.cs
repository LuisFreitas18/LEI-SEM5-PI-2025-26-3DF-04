using System.ComponentModel.DataAnnotations;

namespace PortManagement.Domain.Users
{
    public class ActivateUserDto
    {
        [Required]
        public string Token { get; set; }
    }
}
