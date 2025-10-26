using System;
using Xunit;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace Tests.Domain.ShippingAgents.Representatives
{
    public class RepresentativeNameTests
    {
        [Fact]
        public void Constructor_WithValidName_ShouldTrimAndSet()
        {
            var name = new RepresentativeName("  Alice  ");
            Assert.Equal("Alice", name.Value);
        }

        [Theory]
        [InlineData("")]
        [InlineData("   ")]
        public void Constructor_WithEmptyOrWhitespace_ShouldThrow(string invalid)
        {
            var ex = Assert.Throws<ArgumentException>(() => new RepresentativeName(invalid));
            Assert.Contains("Representative name is required.", ex.Message);
        }
    }
}
