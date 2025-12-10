using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace OEM.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "oem");

            migrationBuilder.CreateTable(
                name: "ComplementaryTasks",
                schema: "oem",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    VesselVisitExecutionId = table.Column<Guid>(type: "uuid", nullable: false),
                    Category = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    ScheduledStart = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ActualStart = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ActualEnd = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    AssignedTo = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    Notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    CreatedBy = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ComplementaryTasks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "OperationPlans",
                schema: "oem",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    VesselVisitId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    VesselName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    PlannedArrival = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    PlannedDeparture = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AssignedDockId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedBy = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    SchedulingAlgorithm = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    GenerationDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OperationPlans", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "VesselVisitExecutions",
                schema: "oem",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    VesselVisitId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    OperationPlanId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    ActualArrival = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ActualDeparture = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselVisitExecutions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PlannedOperations",
                schema: "oem",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    OperationId = table.Column<string>(type: "text", nullable: false),
                    OperationType = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    ContainerCount = table.Column<int>(type: "integer", nullable: false),
                    PlannedStart = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    PlannedEnd = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AssignedResourceId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    OperationPlanId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlannedOperations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlannedOperations_OperationPlans_OperationPlanId",
                        column: x => x.OperationPlanId,
                        principalSchema: "oem",
                        principalTable: "OperationPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ExecutedOperations",
                schema: "oem",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    OperationType = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    ContainerCount = table.Column<int>(type: "integer", nullable: false),
                    ActualStart = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ActualEnd = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AssignedResourceId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    Notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    VesselVisitExecutionId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ExecutedOperations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ExecutedOperations_VesselVisitExecutions_VesselVisitExecuti~",
                        column: x => x.VesselVisitExecutionId,
                        principalSchema: "oem",
                        principalTable: "VesselVisitExecutions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Incidents",
                schema: "oem",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    VesselVisitExecutionId = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Severity = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    OccurredAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Delay = table.Column<TimeSpan>(type: "interval", nullable: false),
                    IsResolved = table.Column<bool>(type: "boolean", nullable: false),
                    ResolvedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Resolution = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    ReportedBy = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Incidents", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Incidents_VesselVisitExecutions_VesselVisitExecutionId",
                        column: x => x.VesselVisitExecutionId,
                        principalSchema: "oem",
                        principalTable: "VesselVisitExecutions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ExecutedOperations_VesselVisitExecutionId",
                schema: "oem",
                table: "ExecutedOperations",
                column: "VesselVisitExecutionId");

            migrationBuilder.CreateIndex(
                name: "IX_Incidents_VesselVisitExecutionId",
                schema: "oem",
                table: "Incidents",
                column: "VesselVisitExecutionId");

            migrationBuilder.CreateIndex(
                name: "IX_OperationPlans_PlannedArrival_PlannedDeparture",
                schema: "oem",
                table: "OperationPlans",
                columns: new[] { "PlannedArrival", "PlannedDeparture" });

            migrationBuilder.CreateIndex(
                name: "IX_OperationPlans_VesselVisitId",
                schema: "oem",
                table: "OperationPlans",
                column: "VesselVisitId");

            migrationBuilder.CreateIndex(
                name: "IX_PlannedOperations_OperationPlanId",
                schema: "oem",
                table: "PlannedOperations",
                column: "OperationPlanId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ComplementaryTasks",
                schema: "oem");

            migrationBuilder.DropTable(
                name: "ExecutedOperations",
                schema: "oem");

            migrationBuilder.DropTable(
                name: "Incidents",
                schema: "oem");

            migrationBuilder.DropTable(
                name: "PlannedOperations",
                schema: "oem");

            migrationBuilder.DropTable(
                name: "VesselVisitExecutions",
                schema: "oem");

            migrationBuilder.DropTable(
                name: "OperationPlans",
                schema: "oem");
        }
    }
}
