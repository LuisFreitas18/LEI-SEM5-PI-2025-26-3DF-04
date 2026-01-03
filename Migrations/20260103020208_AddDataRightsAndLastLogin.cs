using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DDDNetCore.Migrations
{
    /// <inheritdoc />
    public partial class AddDataRightsAndLastLogin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "LastLoginDate",
                schema: "ddd",
                table: "Users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "DataRightsRequests",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserExternalId = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    UserEmail = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    RequestType = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Details = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    ResponseMessage = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    ExportFormat = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    RequestDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CompletionDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DataRightsRequests", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DataRightsRequests_RequestDate",
                schema: "ddd",
                table: "DataRightsRequests",
                column: "RequestDate");

            migrationBuilder.CreateIndex(
                name: "IX_DataRightsRequests_Status",
                schema: "ddd",
                table: "DataRightsRequests",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_DataRightsRequests_UserExternalId",
                schema: "ddd",
                table: "DataRightsRequests",
                column: "UserExternalId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DataRightsRequests",
                schema: "ddd");

            migrationBuilder.DropColumn(
                name: "LastLoginDate",
                schema: "ddd",
                table: "Users");
        }
    }
}
