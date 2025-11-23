using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using PortManagement.Domain.Users;

namespace PortManagement.Infrastructure.Users
{
    public class ActivationEmailSender : IActivationEmailSender
    {
        private readonly ActivationOptions _options;
        private readonly ILogger<ActivationEmailSender> _logger;

        public ActivationEmailSender(IOptions<ActivationOptions> options, ILogger<ActivationEmailSender> logger)
        {
            _options = options?.Value ?? new ActivationOptions();
            _logger = logger;
        }

        public async Task SendActivationEmailAsync(string email, string name, string activationLink)
        {
            // If no SMTP host is configured, log the link instead of failing.
            if (string.IsNullOrWhiteSpace(_options.SmtpHost))
            {
                _logger.LogInformation("Activation link for {Email}: {Link}", email, activationLink);
                return;
            }

            try
            {
                using var client = new SmtpClient(_options.SmtpHost, _options.SmtpPort)
                {
                    EnableSsl = _options.EnableSsl
                };

                if (!string.IsNullOrWhiteSpace(_options.SmtpUser))
                {
                    client.Credentials = new NetworkCredential(_options.SmtpUser, _options.SmtpPassword);
                }

                var from = string.IsNullOrWhiteSpace(_options.From)
                    ? "no-reply@port-management.local"
                    : _options.From;

                var mail = new MailMessage(from, email)
                {
                    Subject = "Activate your Port Management account",
                    Body = $"Hello {name ?? email},\n\n" +
                           $"You have been granted access to the Port Management System. " +
                           $"To start using the platform, please activate your account using the link below:\n\n" +
                           $"{activationLink}\n\n" +
                           $"If you did not expect this invitation you can safely ignore this email."
                };

                await client.SendMailAsync(mail);
            }
            catch (SmtpException ex)
            {
                _logger.LogError(ex, "Failed to send activation email to {Email}. SMTP Host: {Host}, Port: {Port}, SSL: {Ssl}",
                    email, _options.SmtpHost, _options.SmtpPort, _options.EnableSsl);
                _logger.LogInformation("Activation link for {Email}: {Link}", email, activationLink);
                // Do not block user creation/assignment on SMTP failures
            }
        }
    }
}
