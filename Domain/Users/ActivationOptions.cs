namespace PortManagement.Domain.Users
{
    public class ActivationOptions
    {
        public string BaseActivationUrl { get; set; } = "http://10.9.10.33/users/activate";
        public int TokenTtlHours { get; set; } = 72;

        // Optional SMTP configuration (logs to console when not provided)
        public string SmtpHost { get; set; }
        public int SmtpPort { get; set; } = 25;
        public string SmtpUser { get; set; }
        public string SmtpPassword { get; set; }
        public bool EnableSsl { get; set; } = true;
        public string From { get; set; } = "no-reply@port-management.local";
    }
}
