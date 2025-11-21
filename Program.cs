using Microsoft.AspNetCore;
using Microsoft.AspNetCore.Hosting;

namespace PortManagement
{
    public class Program
    {
        public static void Main(string[] args)
        {
            CreateWebHostBuilder(args).Build().Run();
        }

        public static IWebHostBuilder CreateWebHostBuilder(string[] args) =>
            WebHost.CreateDefaultBuilder(args)
                .UseStartup<Startup>();
                // UseUrls removed - use ASPNETCORE_URLS environment variable or appsettings.json Kestrel configuration instead
    }
}
