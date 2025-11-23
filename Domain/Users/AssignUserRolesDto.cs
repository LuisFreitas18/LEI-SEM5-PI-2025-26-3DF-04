using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PortManagement.Domain.Users
{
    public class AssignUserRolesDto
    {
        [Required]
        public string UserId { get; set; } // IAM user identifier (sub)

        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public List<string> Roles { get; set; } = new List<string>();

        /// <summary>
        /// If true, a fresh activation link is issued even if one already exists.
        /// </summary>
        public bool ResendActivationLink { get; set; } = false;
    }
}
