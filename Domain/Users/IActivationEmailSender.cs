using System.Threading.Tasks;

namespace PortManagement.Domain.Users
{
    public interface IActivationEmailSender
    {
        Task SendActivationEmailAsync(string email, string name, string activationLink);
    }
}
