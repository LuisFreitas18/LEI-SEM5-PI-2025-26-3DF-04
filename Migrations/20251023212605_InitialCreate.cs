using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DDDNetCore.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "ddd");

            migrationBuilder.EnsureSchema(
                name: "PortManagement");

            migrationBuilder.CreateTable(
                name: "Docks",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DockName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    DockLocation = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Length = table.Column<double>(type: "float", nullable: false),
                    Depth = table.Column<double>(type: "float", nullable: false),
                    MaxDraft = table.Column<double>(type: "float", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Docks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Qualifications",
                schema: "ddd",
                columns: table => new
                {
                    Code = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    Code1 = table.Column<string>(type: "nvarchar(max)", nullable: true, computedColumnSql: "Code"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Qualifications", x => x.Code);
                });

            migrationBuilder.CreateTable(
                name: "Resources",
                schema: "ddd",
                columns: table => new
                {
                    Code = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Code1 = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IsMovable = table.Column<bool>(type: "bit", nullable: true),
                    MovableType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    StaticType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CraneContainersPerHour = table.Column<double>(type: "float", nullable: true),
                    TruckContainersPerTrip = table.Column<double>(type: "float", nullable: true),
                    TruckAverageSpeedPerHour = table.Column<double>(type: "float", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SetupTimeSeconds = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resources", x => x.Code);
                });

            migrationBuilder.CreateTable(
                name: "ShippingAgentOrganizations",
                schema: "PortManagement",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    LegalName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    AlternativeName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Address = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    TaxNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ShippingAgentOrganizations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "StaffMembers",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ShortName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Phone = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    StartDay = table.Column<int>(type: "int", nullable: true),
                    EndDay = table.Column<int>(type: "int", nullable: true),
                    StartHour = table.Column<TimeSpan>(type: "time", nullable: true),
                    EndHour = table.Column<TimeSpan>(type: "time", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DeactivationDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeactivationReason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StaffMembers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "StorageAreas",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AreaId = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    MaxCapacityTEU = table.Column<double>(type: "float", nullable: false),
                    CurrentOccupancyTEU = table.Column<double>(type: "float", nullable: false),
                    Location = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StorageType = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StorageAreas", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "VesselTypes",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VesselTypeName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    VesselTypeDescription = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    VesselCapacityTEU = table.Column<double>(type: "float", nullable: false),
                    MaxRows = table.Column<int>(type: "int", nullable: true),
                    MaxBays = table.Column<int>(type: "int", nullable: true),
                    MaxTiers = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselTypes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ResourceDocks",
                schema: "ddd",
                columns: table => new
                {
                    ResourceCode = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ResourceDocks", x => new { x.ResourceCode, x.DockId });
                    table.ForeignKey(
                        name: "FK_ResourceDocks_Docks_DockId",
                        column: x => x.DockId,
                        principalSchema: "ddd",
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ResourceDocks_Resources_ResourceCode",
                        column: x => x.ResourceCode,
                        principalSchema: "ddd",
                        principalTable: "Resources",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ResourceQualifications",
                schema: "ddd",
                columns: table => new
                {
                    ResourceCode = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    QualificationCode = table.Column<string>(type: "nvarchar(15)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ResourceQualifications", x => new { x.ResourceCode, x.QualificationCode });
                    table.ForeignKey(
                        name: "FK_ResourceQualifications_Qualifications_QualificationCode",
                        column: x => x.QualificationCode,
                        principalSchema: "ddd",
                        principalTable: "Qualifications",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ResourceQualifications_Resources_ResourceCode",
                        column: x => x.ResourceCode,
                        principalSchema: "ddd",
                        principalTable: "Resources",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ShippingAgentRepresentatives",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CitizenId = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Nationality = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    PhoneNumber = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    ShippingAgentOrganizationId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ShippingAgentRepresentatives", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ShippingAgentRepresentatives_ShippingAgentOrganizations_ShippingAgentOrganizationId",
                        column: x => x.ShippingAgentOrganizationId,
                        principalSchema: "PortManagement",
                        principalTable: "ShippingAgentOrganizations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "StaffMemberQualifications",
                schema: "ddd",
                columns: table => new
                {
                    StaffMemberId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    QualificationCode = table.Column<string>(type: "nvarchar(15)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StaffMemberQualifications", x => new { x.StaffMemberId, x.QualificationCode });
                    table.ForeignKey(
                        name: "FK_StaffMemberQualifications_Qualifications_QualificationCode",
                        column: x => x.QualificationCode,
                        principalSchema: "ddd",
                        principalTable: "Qualifications",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_StaffMemberQualifications_StaffMembers_StaffMemberId",
                        column: x => x.StaffMemberId,
                        principalSchema: "ddd",
                        principalTable: "StaffMembers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "DockStorageAreas",
                columns: table => new
                {
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StorageAreasId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DockStorageAreas", x => new { x.DockId, x.StorageAreasId });
                    table.ForeignKey(
                        name: "FK_DockStorageAreas_Docks_DockId",
                        column: x => x.DockId,
                        principalSchema: "ddd",
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_DockStorageAreas_StorageAreas_StorageAreasId",
                        column: x => x.StorageAreasId,
                        principalTable: "StorageAreas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "StorageAreaDocks",
                columns: table => new
                {
                    DocksId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StorageAreaId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StorageAreaDocks", x => new { x.DocksId, x.StorageAreaId });
                    table.ForeignKey(
                        name: "FK_StorageAreaDocks_Docks_DocksId",
                        column: x => x.DocksId,
                        principalSchema: "ddd",
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_StorageAreaDocks_StorageAreas_StorageAreaId",
                        column: x => x.StorageAreaId,
                        principalTable: "StorageAreas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "DockVesselTypes",
                schema: "ddd",
                columns: table => new
                {
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VesselTypesId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DockVesselTypes", x => new { x.DockId, x.VesselTypesId });
                    table.ForeignKey(
                        name: "FK_DockVesselTypes_Docks_DockId",
                        column: x => x.DockId,
                        principalSchema: "ddd",
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_DockVesselTypes_VesselTypes_VesselTypesId",
                        column: x => x.VesselTypesId,
                        principalSchema: "ddd",
                        principalTable: "VesselTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Vessels",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VesselName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    IMONumber = table.Column<string>(type: "nvarchar(7)", maxLength: 7, nullable: false),
                    Owner = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CaptainName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    CaptainRole = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    VesselTypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Vessels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Vessels_VesselTypes",
                        column: x => x.VesselTypeId,
                        principalSchema: "ddd",
                        principalTable: "VesselTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "VesselTypeDocks",
                schema: "ddd",
                columns: table => new
                {
                    DocksId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VesselTypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselTypeDocks", x => new { x.DocksId, x.VesselTypeId });
                    table.ForeignKey(
                        name: "FK_VesselTypeDocks_Docks_DocksId",
                        column: x => x.DocksId,
                        principalSchema: "ddd",
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_VesselTypeDocks_VesselTypes_VesselTypeId",
                        column: x => x.VesselTypeId,
                        principalSchema: "ddd",
                        principalTable: "VesselTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "VesselCrew",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Role = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    VesselId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselCrew", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VesselCrew_Vessels_VesselId",
                        column: x => x.VesselId,
                        principalTable: "Vessels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "VesselSafetyCrew",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Role = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    VesselId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselSafetyCrew", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VesselSafetyCrew_Vessels_VesselId",
                        column: x => x.VesselId,
                        principalTable: "Vessels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "VesselVisits",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VisitId = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ETA = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ETD = table.Column<DateTime>(type: "datetime2", nullable: false),
                    VisitStatus = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    RejectionReason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CargoManifestLoading_ContainerISO = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CargoManifestLoading_NumberOfContainers = table.Column<int>(type: "int", nullable: true),
                    CargoManifestLoading_IsDangerousCargo = table.Column<bool>(type: "bit", nullable: true),
                    CargoManifestLoading_CargoType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CargoManifestUnloading_ContainerISO = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CargoManifestUnloading_NumberOfContainers = table.Column<int>(type: "int", nullable: true),
                    CargoManifestUnloading_IsDangerousCargo = table.Column<bool>(type: "bit", nullable: true),
                    CargoManifestUnloading_CargoType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    VesselId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ShippingAgentRepresentativeId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselVisits", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VesselVisits_Docks_DockId",
                        column: x => x.DockId,
                        principalSchema: "ddd",
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_VesselVisits_ShippingAgentRepresentatives_ShippingAgentRepresentativeId",
                        column: x => x.ShippingAgentRepresentativeId,
                        principalSchema: "ddd",
                        principalTable: "ShippingAgentRepresentatives",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_VesselVisits_Vessels_VesselId",
                        column: x => x.VesselId,
                        principalTable: "Vessels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "VesselVisitDecisionLogs",
                schema: "ddd",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DecisionStatus = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OfficerId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    VesselVisitId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselVisitDecisionLogs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VesselVisitDecisionLogs_VesselVisits_VesselVisitId",
                        column: x => x.VesselVisitId,
                        principalSchema: "ddd",
                        principalTable: "VesselVisits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "VesselVisitResources",
                schema: "ddd",
                columns: table => new
                {
                    ResourcesId = table.Column<string>(type: "nvarchar(20)", nullable: false),
                    VesselVisitsId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselVisitResources", x => new { x.ResourcesId, x.VesselVisitsId });
                    table.ForeignKey(
                        name: "FK_VesselVisitResources_Resources_ResourcesId",
                        column: x => x.ResourcesId,
                        principalSchema: "ddd",
                        principalTable: "Resources",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_VesselVisitResources_VesselVisits_VesselVisitsId",
                        column: x => x.VesselVisitsId,
                        principalSchema: "ddd",
                        principalTable: "VesselVisits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "VesselVisitStaffMembers",
                schema: "ddd",
                columns: table => new
                {
                    StaffMembersId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    VesselVisitsId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselVisitStaffMembers", x => new { x.StaffMembersId, x.VesselVisitsId });
                    table.ForeignKey(
                        name: "FK_VesselVisitStaffMembers_StaffMembers_StaffMembersId",
                        column: x => x.StaffMembersId,
                        principalSchema: "ddd",
                        principalTable: "StaffMembers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_VesselVisitStaffMembers_VesselVisits_VesselVisitsId",
                        column: x => x.VesselVisitsId,
                        principalSchema: "ddd",
                        principalTable: "VesselVisits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Docks_DockName",
                schema: "ddd",
                table: "Docks",
                column: "DockName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_DockStorageAreas_StorageAreasId",
                table: "DockStorageAreas",
                column: "StorageAreasId");

            migrationBuilder.CreateIndex(
                name: "IX_DockVesselTypes_VesselTypesId",
                schema: "ddd",
                table: "DockVesselTypes",
                column: "VesselTypesId");

            migrationBuilder.CreateIndex(
                name: "IX_Qualifications_Code",
                schema: "ddd",
                table: "Qualifications",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ResourceDocks_DockId",
                schema: "ddd",
                table: "ResourceDocks",
                column: "DockId");

            migrationBuilder.CreateIndex(
                name: "IX_ResourceQualifications_QualificationCode",
                schema: "ddd",
                table: "ResourceQualifications",
                column: "QualificationCode");

            migrationBuilder.CreateIndex(
                name: "IX_Resources_Code",
                schema: "ddd",
                table: "Resources",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ShippingAgentRepresentatives_ShippingAgentOrganizationId",
                schema: "ddd",
                table: "ShippingAgentRepresentatives",
                column: "ShippingAgentOrganizationId");

            migrationBuilder.CreateIndex(
                name: "IX_StaffMemberQualifications_QualificationCode",
                schema: "ddd",
                table: "StaffMemberQualifications",
                column: "QualificationCode");

            migrationBuilder.CreateIndex(
                name: "IX_StorageAreaDocks_StorageAreaId",
                table: "StorageAreaDocks",
                column: "StorageAreaId");

            migrationBuilder.CreateIndex(
                name: "IX_StorageAreas_AreaId",
                table: "StorageAreas",
                column: "AreaId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_VesselCrew_VesselId",
                table: "VesselCrew",
                column: "VesselId");

            migrationBuilder.CreateIndex(
                name: "IX_Vessels_IMONumber",
                table: "Vessels",
                column: "IMONumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Vessels_VesselTypeId",
                table: "Vessels",
                column: "VesselTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselSafetyCrew_VesselId",
                table: "VesselSafetyCrew",
                column: "VesselId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselTypeDocks_VesselTypeId",
                schema: "ddd",
                table: "VesselTypeDocks",
                column: "VesselTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselTypes_VesselTypeName",
                schema: "ddd",
                table: "VesselTypes",
                column: "VesselTypeName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisitDecisionLogs_VesselVisitId",
                schema: "ddd",
                table: "VesselVisitDecisionLogs",
                column: "VesselVisitId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisitResources_VesselVisitsId",
                schema: "ddd",
                table: "VesselVisitResources",
                column: "VesselVisitsId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_DockId",
                schema: "ddd",
                table: "VesselVisits",
                column: "DockId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_ETA",
                schema: "ddd",
                table: "VesselVisits",
                column: "ETA");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_ETD",
                schema: "ddd",
                table: "VesselVisits",
                column: "ETD");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_ShippingAgentRepresentativeId",
                schema: "ddd",
                table: "VesselVisits",
                column: "ShippingAgentRepresentativeId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_VesselId",
                schema: "ddd",
                table: "VesselVisits",
                column: "VesselId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_VisitId",
                schema: "ddd",
                table: "VesselVisits",
                column: "VisitId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisits_VisitStatus",
                schema: "ddd",
                table: "VesselVisits",
                column: "VisitStatus");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisitStaffMembers_VesselVisitsId",
                schema: "ddd",
                table: "VesselVisitStaffMembers",
                column: "VesselVisitsId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DockStorageAreas");

            migrationBuilder.DropTable(
                name: "DockVesselTypes",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "ResourceDocks",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "ResourceQualifications",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "StaffMemberQualifications",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "StorageAreaDocks");

            migrationBuilder.DropTable(
                name: "VesselCrew");

            migrationBuilder.DropTable(
                name: "VesselSafetyCrew");

            migrationBuilder.DropTable(
                name: "VesselTypeDocks",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "VesselVisitDecisionLogs",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "VesselVisitResources",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "VesselVisitStaffMembers",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "Qualifications",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "StorageAreas");

            migrationBuilder.DropTable(
                name: "Resources",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "StaffMembers",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "VesselVisits",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "Docks",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "ShippingAgentRepresentatives",
                schema: "ddd");

            migrationBuilder.DropTable(
                name: "Vessels");

            migrationBuilder.DropTable(
                name: "ShippingAgentOrganizations",
                schema: "PortManagement");

            migrationBuilder.DropTable(
                name: "VesselTypes",
                schema: "ddd");
        }
    }
}
