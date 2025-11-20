using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DDDNetCore.Migrations
{
    /// <inheritdoc />
    public partial class MoveShippingAgentsToSingleSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameTable(
                name: "ShippingAgentOrganizations",
                schema: "PortManagement",
                newName: "ShippingAgentOrganizations",
                newSchema: "ddd");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "PortManagement");

            migrationBuilder.RenameTable(
                name: "ShippingAgentOrganizations",
                schema: "ddd",
                newName: "ShippingAgentOrganizations",
                newSchema: "PortManagement");
        }
    }
}
