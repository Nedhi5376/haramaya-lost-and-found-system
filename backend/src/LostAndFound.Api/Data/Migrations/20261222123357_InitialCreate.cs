using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LostAndFound.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CampusLocations",
                columns: table => new
                {
                    LocationId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    LocationName = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    IsActive = table.Column<bool>(type: "INTEGER", nullable: false, defaultValue: true),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CampusLocations", x => x.LocationId);
                });

            migrationBuilder.CreateTable(
                name: "ItemCategories",
                columns: table => new
                {
                    CategoryId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    CategoryName = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    IsActive = table.Column<bool>(type: "INTEGER", nullable: false, defaultValue: true),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ItemCategories", x => x.CategoryId);
                });

            migrationBuilder.CreateTable(
                name: "Roles",
                columns: table => new
                {
                    RoleId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    RoleName = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Roles", x => x.RoleId);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    UserId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    RoleId = table.Column<int>(type: "INTEGER", nullable: false),
                    FullName = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    Email = table.Column<string>(type: "TEXT", maxLength: 150, nullable: false),
                    PhoneNumber = table.Column<string>(type: "TEXT", maxLength: 25, nullable: false),
                    PasswordHash = table.Column<string>(type: "TEXT", maxLength: 255, nullable: false),
                    IsActive = table.Column<bool>(type: "INTEGER", nullable: false, defaultValue: true),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.UserId);
                    table.ForeignKey(
                        name: "FK_Users_Roles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "Roles",
                        principalColumn: "RoleId");
                });

            migrationBuilder.CreateTable(
                name: "FoundItems",
                columns: table => new
                {
                    FoundItemId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    ReferenceCode = table.Column<string>(type: "TEXT", maxLength: 30, nullable: false),
                    FoundByUserId = table.Column<int>(type: "INTEGER", nullable: false),
                    CategoryId = table.Column<int>(type: "INTEGER", nullable: false),
                    LocationId = table.Column<int>(type: "INTEGER", nullable: false),
                    Title = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    PublicDescription = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: false),
                    PrivateDetails = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: true),
                    DateFound = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    Status = table.Column<string>(type: "TEXT", maxLength: 30, nullable: false, defaultValue: "Pending Verification"),
                    StorageBinCode = table.Column<string>(type: "TEXT", maxLength: 40, nullable: true),
                    CheckedByUserId = table.Column<int>(type: "INTEGER", nullable: true),
                    CheckedAt = table.Column<DateTime>(type: "TEXT", nullable: true),
                    RejectionNote = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FoundItems", x => x.FoundItemId);
                    table.CheckConstraint("CK_FoundItems_Status", "Status IN ('Pending Verification','Available','Claimed','Returned','Rejected')");
                    table.CheckConstraint("CK_FoundItems_Workflow", "(Status = 'Pending Verification' AND CheckedByUserId IS NULL AND CheckedAt IS NULL AND StorageBinCode IS NULL AND RejectionNote IS NULL) OR (Status IN ('Available','Claimed','Returned') AND CheckedByUserId IS NOT NULL AND CheckedAt IS NOT NULL AND StorageBinCode IS NOT NULL AND RejectionNote IS NULL) OR (Status = 'Rejected' AND CheckedByUserId IS NOT NULL AND CheckedAt IS NOT NULL AND RejectionNote IS NOT NULL)");
                    table.ForeignKey(
                        name: "FK_FoundItems_CampusLocations_LocationId",
                        column: x => x.LocationId,
                        principalTable: "CampusLocations",
                        principalColumn: "LocationId");
                    table.ForeignKey(
                        name: "FK_FoundItems_ItemCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "ItemCategories",
                        principalColumn: "CategoryId");
                    table.ForeignKey(
                        name: "FK_FoundItems_Users_CheckedByUserId",
                        column: x => x.CheckedByUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                    table.ForeignKey(
                        name: "FK_FoundItems_Users_FoundByUserId",
                        column: x => x.FoundByUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                });

            migrationBuilder.CreateTable(
                name: "LostReports",
                columns: table => new
                {
                    LostReportId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    ReferenceCode = table.Column<string>(type: "TEXT", maxLength: 30, nullable: false),
                    ReporterUserId = table.Column<int>(type: "INTEGER", nullable: false),
                    CategoryId = table.Column<int>(type: "INTEGER", nullable: false),
                    LocationId = table.Column<int>(type: "INTEGER", nullable: false),
                    Title = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: false),
                    DateLost = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    PhotoPath = table.Column<string>(type: "TEXT", maxLength: 260, nullable: true),
                    PhotoContentType = table.Column<string>(type: "TEXT", maxLength: 50, nullable: true),
                    PhotoSizeBytes = table.Column<int>(type: "INTEGER", nullable: true),
                    Status = table.Column<string>(type: "TEXT", maxLength: 30, nullable: false, defaultValue: "Open"),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    UpdatedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LostReports", x => x.LostReportId);
                    table.CheckConstraint("CK_LostReports_PhotoAll", "(PhotoPath IS NULL AND PhotoContentType IS NULL AND PhotoSizeBytes IS NULL) OR (PhotoPath IS NOT NULL AND PhotoContentType IN ('image/jpeg','image/png') AND PhotoSizeBytes BETWEEN 1 AND 2097152)");
                    table.CheckConstraint("CK_LostReports_Status", "Status IN ('Open','Matched','Resolved','Cancelled')");
                    table.ForeignKey(
                        name: "FK_LostReports_CampusLocations_LocationId",
                        column: x => x.LocationId,
                        principalTable: "CampusLocations",
                        principalColumn: "LocationId");
                    table.ForeignKey(
                        name: "FK_LostReports_ItemCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "ItemCategories",
                        principalColumn: "CategoryId");
                    table.ForeignKey(
                        name: "FK_LostReports_Users_ReporterUserId",
                        column: x => x.ReporterUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                });

            migrationBuilder.CreateTable(
                name: "Claims",
                columns: table => new
                {
                    ClaimId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    FoundItemId = table.Column<int>(type: "INTEGER", nullable: false),
                    ClaimantUserId = table.Column<int>(type: "INTEGER", nullable: false),
                    ProofDescription = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: false),
                    ContactPhone = table.Column<string>(type: "TEXT", maxLength: 25, nullable: false),
                    Status = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false, defaultValue: "Pending"),
                    SubmittedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    ReviewedByUserId = table.Column<int>(type: "INTEGER", nullable: true),
                    ReviewedAt = table.Column<DateTime>(type: "TEXT", nullable: true),
                    RejectionReason = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Claims", x => x.ClaimId);
                    table.CheckConstraint("CK_Claims_ProofMinLen", "length(ProofDescription) >= 15");
                    table.CheckConstraint("CK_Claims_Status", "Status IN ('Pending','Approved','Rejected')");
                    table.CheckConstraint("CK_Claims_Workflow", "(Status = 'Pending' AND ReviewedByUserId IS NULL AND ReviewedAt IS NULL AND RejectionReason IS NULL) OR (Status = 'Approved' AND ReviewedByUserId IS NOT NULL AND ReviewedAt IS NOT NULL AND RejectionReason IS NULL) OR (Status = 'Rejected' AND ReviewedByUserId IS NOT NULL AND ReviewedAt IS NOT NULL AND RejectionReason IS NOT NULL)");
                    table.ForeignKey(
                        name: "FK_Claims_FoundItems_FoundItemId",
                        column: x => x.FoundItemId,
                        principalTable: "FoundItems",
                        principalColumn: "FoundItemId");
                    table.ForeignKey(
                        name: "FK_Claims_Users_ClaimantUserId",
                        column: x => x.ClaimantUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                    table.ForeignKey(
                        name: "FK_Claims_Users_ReviewedByUserId",
                        column: x => x.ReviewedByUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                });

            migrationBuilder.CreateTable(
                name: "Matches",
                columns: table => new
                {
                    MatchId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    LostReportId = table.Column<int>(type: "INTEGER", nullable: false),
                    FoundItemId = table.Column<int>(type: "INTEGER", nullable: false),
                    MatchedByUserId = table.Column<int>(type: "INTEGER", nullable: false),
                    MatchedAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Matches", x => x.MatchId);
                    table.ForeignKey(
                        name: "FK_Matches_FoundItems_FoundItemId",
                        column: x => x.FoundItemId,
                        principalTable: "FoundItems",
                        principalColumn: "FoundItemId");
                    table.ForeignKey(
                        name: "FK_Matches_LostReports_LostReportId",
                        column: x => x.LostReportId,
                        principalTable: "LostReports",
                        principalColumn: "LostReportId");
                    table.ForeignKey(
                        name: "FK_Matches_Users_MatchedByUserId",
                        column: x => x.MatchedByUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                });

            migrationBuilder.CreateTable(
                name: "Handovers",
                columns: table => new
                {
                    HandoverId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    ClaimId = table.Column<int>(type: "INTEGER", nullable: false),
                    HandedByUserId = table.Column<int>(type: "INTEGER", nullable: false),
                    IdDocumentType = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false),
                    IdDocumentNumber = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    Notes = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true),
                    HandedOverAt = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Handovers", x => x.HandoverId);
                    table.ForeignKey(
                        name: "FK_Handovers_Claims_ClaimId",
                        column: x => x.ClaimId,
                        principalTable: "Claims",
                        principalColumn: "ClaimId");
                    table.ForeignKey(
                        name: "FK_Handovers_Users_HandedByUserId",
                        column: x => x.HandedByUserId,
                        principalTable: "Users",
                        principalColumn: "UserId");
                });

            migrationBuilder.CreateIndex(
                name: "IX_CampusLocations_LocationName",
                table: "CampusLocations",
                column: "LocationName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Claims_ClaimantUserId",
                table: "Claims",
                column: "ClaimantUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Claims_ReviewedByUserId",
                table: "Claims",
                column: "ReviewedByUserId");

            migrationBuilder.CreateIndex(
                name: "UX_Claims_ActivePerUser",
                table: "Claims",
                columns: new[] { "FoundItemId", "ClaimantUserId" },
                unique: true,
                filter: "Status IN ('Pending','Approved')");

            migrationBuilder.CreateIndex(
                name: "UX_Claims_OneApproved",
                table: "Claims",
                column: "FoundItemId",
                unique: true,
                filter: "Status = 'Approved'");

            migrationBuilder.CreateIndex(
                name: "IX_FoundItems_CategoryId",
                table: "FoundItems",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_FoundItems_CheckedByUserId",
                table: "FoundItems",
                column: "CheckedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_FoundItems_FoundByUserId",
                table: "FoundItems",
                column: "FoundByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_FoundItems_LocationId",
                table: "FoundItems",
                column: "LocationId");

            migrationBuilder.CreateIndex(
                name: "IX_FoundItems_ReferenceCode",
                table: "FoundItems",
                column: "ReferenceCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_FoundItems_Status_CategoryId_LocationId_DateFound",
                table: "FoundItems",
                columns: new[] { "Status", "CategoryId", "LocationId", "DateFound" });

            migrationBuilder.CreateIndex(
                name: "IX_Handovers_ClaimId",
                table: "Handovers",
                column: "ClaimId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Handovers_HandedByUserId",
                table: "Handovers",
                column: "HandedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ItemCategories_CategoryName",
                table: "ItemCategories",
                column: "CategoryName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LostReports_CategoryId",
                table: "LostReports",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_LostReports_LocationId",
                table: "LostReports",
                column: "LocationId");

            migrationBuilder.CreateIndex(
                name: "IX_LostReports_ReferenceCode",
                table: "LostReports",
                column: "ReferenceCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LostReports_ReporterUserId",
                table: "LostReports",
                column: "ReporterUserId");

            migrationBuilder.CreateIndex(
                name: "IX_LostReports_Status_CategoryId_LocationId_DateLost",
                table: "LostReports",
                columns: new[] { "Status", "CategoryId", "LocationId", "DateLost" });

            migrationBuilder.CreateIndex(
                name: "IX_Matches_FoundItemId",
                table: "Matches",
                column: "FoundItemId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Matches_LostReportId",
                table: "Matches",
                column: "LostReportId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Matches_MatchedByUserId",
                table: "Matches",
                column: "MatchedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Roles_RoleName",
                table: "Roles",
                column: "RoleName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_RoleId",
                table: "Users",
                column: "RoleId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Handovers");

            migrationBuilder.DropTable(
                name: "Matches");

            migrationBuilder.DropTable(
                name: "Claims");

            migrationBuilder.DropTable(
                name: "LostReports");

            migrationBuilder.DropTable(
                name: "FoundItems");

            migrationBuilder.DropTable(
                name: "CampusLocations");

            migrationBuilder.DropTable(
                name: "ItemCategories");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Roles");
        }
    }
}
