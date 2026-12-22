CREATE TABLE IF NOT EXISTS "__EFMigrationsHistory" (
    "MigrationId" TEXT NOT NULL CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY,
    "ProductVersion" TEXT NOT NULL
);

BEGIN TRANSACTION;

CREATE TABLE "CampusLocations" (
    "LocationId" INTEGER NOT NULL CONSTRAINT "PK_CampusLocations" PRIMARY KEY AUTOINCREMENT,
    "LocationName" TEXT NOT NULL,
    "IsActive" INTEGER NOT NULL DEFAULT 1,
    "CreatedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE TABLE "ItemCategories" (
    "CategoryId" INTEGER NOT NULL CONSTRAINT "PK_ItemCategories" PRIMARY KEY AUTOINCREMENT,
    "CategoryName" TEXT NOT NULL,
    "IsActive" INTEGER NOT NULL DEFAULT 1,
    "CreatedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE TABLE "Roles" (
    "RoleId" INTEGER NOT NULL CONSTRAINT "PK_Roles" PRIMARY KEY AUTOINCREMENT,
    "RoleName" TEXT NOT NULL
);

CREATE TABLE "Users" (
    "UserId" INTEGER NOT NULL CONSTRAINT "PK_Users" PRIMARY KEY AUTOINCREMENT,
    "RoleId" INTEGER NOT NULL,
    "FullName" TEXT NOT NULL,
    "Email" TEXT NOT NULL,
    "PhoneNumber" TEXT NOT NULL,
    "PasswordHash" TEXT NOT NULL,
    "IsActive" INTEGER NOT NULL DEFAULT 1,
    "CreatedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    CONSTRAINT "FK_Users_Roles_RoleId" FOREIGN KEY ("RoleId") REFERENCES "Roles" ("RoleId")
);

CREATE TABLE "FoundItems" (
    "FoundItemId" INTEGER NOT NULL CONSTRAINT "PK_FoundItems" PRIMARY KEY AUTOINCREMENT,
    "ReferenceCode" TEXT NOT NULL,
    "FoundByUserId" INTEGER NOT NULL,
    "CategoryId" INTEGER NOT NULL,
    "LocationId" INTEGER NOT NULL,
    "Title" TEXT NOT NULL,
    "PublicDescription" TEXT NOT NULL,
    "PrivateDetails" TEXT NULL,
    "DateFound" TEXT NOT NULL,
    "Status" TEXT NOT NULL DEFAULT 'Pending Verification',
    "StorageBinCode" TEXT NULL,
    "CheckedByUserId" INTEGER NULL,
    "CheckedAt" TEXT NULL,
    "RejectionNote" TEXT NULL,
    "CreatedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    CONSTRAINT "CK_FoundItems_Status" CHECK (Status IN ('Pending Verification','Available','Claimed','Returned','Rejected')),
    CONSTRAINT "CK_FoundItems_Workflow" CHECK ((Status = 'Pending Verification' AND CheckedByUserId IS NULL AND CheckedAt IS NULL AND StorageBinCode IS NULL AND RejectionNote IS NULL) OR (Status IN ('Available','Claimed','Returned') AND CheckedByUserId IS NOT NULL AND CheckedAt IS NOT NULL AND StorageBinCode IS NOT NULL AND RejectionNote IS NULL) OR (Status = 'Rejected' AND CheckedByUserId IS NOT NULL AND CheckedAt IS NOT NULL AND RejectionNote IS NOT NULL)),
    CONSTRAINT "FK_FoundItems_CampusLocations_LocationId" FOREIGN KEY ("LocationId") REFERENCES "CampusLocations" ("LocationId"),
    CONSTRAINT "FK_FoundItems_ItemCategories_CategoryId" FOREIGN KEY ("CategoryId") REFERENCES "ItemCategories" ("CategoryId"),
    CONSTRAINT "FK_FoundItems_Users_CheckedByUserId" FOREIGN KEY ("CheckedByUserId") REFERENCES "Users" ("UserId"),
    CONSTRAINT "FK_FoundItems_Users_FoundByUserId" FOREIGN KEY ("FoundByUserId") REFERENCES "Users" ("UserId")
);

CREATE TABLE "LostReports" (
    "LostReportId" INTEGER NOT NULL CONSTRAINT "PK_LostReports" PRIMARY KEY AUTOINCREMENT,
    "ReferenceCode" TEXT NOT NULL,
    "ReporterUserId" INTEGER NOT NULL,
    "CategoryId" INTEGER NOT NULL,
    "LocationId" INTEGER NOT NULL,
    "Title" TEXT NOT NULL,
    "Description" TEXT NOT NULL,
    "DateLost" TEXT NOT NULL,
    "PhotoPath" TEXT NULL,
    "PhotoContentType" TEXT NULL,
    "PhotoSizeBytes" INTEGER NULL,
    "Status" TEXT NOT NULL DEFAULT 'Open',
    "CreatedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    "UpdatedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    CONSTRAINT "CK_LostReports_PhotoAll" CHECK ((PhotoPath IS NULL AND PhotoContentType IS NULL AND PhotoSizeBytes IS NULL) OR (PhotoPath IS NOT NULL AND PhotoContentType IN ('image/jpeg','image/png') AND PhotoSizeBytes BETWEEN 1 AND 2097152)),
    CONSTRAINT "CK_LostReports_Status" CHECK (Status IN ('Open','Matched','Resolved','Cancelled')),
    CONSTRAINT "FK_LostReports_CampusLocations_LocationId" FOREIGN KEY ("LocationId") REFERENCES "CampusLocations" ("LocationId"),
    CONSTRAINT "FK_LostReports_ItemCategories_CategoryId" FOREIGN KEY ("CategoryId") REFERENCES "ItemCategories" ("CategoryId"),
    CONSTRAINT "FK_LostReports_Users_ReporterUserId" FOREIGN KEY ("ReporterUserId") REFERENCES "Users" ("UserId")
);

CREATE TABLE "Claims" (
    "ClaimId" INTEGER NOT NULL CONSTRAINT "PK_Claims" PRIMARY KEY AUTOINCREMENT,
    "FoundItemId" INTEGER NOT NULL,
    "ClaimantUserId" INTEGER NOT NULL,
    "ProofDescription" TEXT NOT NULL,
    "ContactPhone" TEXT NOT NULL,
    "Status" TEXT NOT NULL DEFAULT 'Pending',
    "SubmittedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    "ReviewedByUserId" INTEGER NULL,
    "ReviewedAt" TEXT NULL,
    "RejectionReason" TEXT NULL,
    CONSTRAINT "CK_Claims_ProofMinLen" CHECK (length(ProofDescription) >= 15),
    CONSTRAINT "CK_Claims_Status" CHECK (Status IN ('Pending','Approved','Rejected')),
    CONSTRAINT "CK_Claims_Workflow" CHECK ((Status = 'Pending' AND ReviewedByUserId IS NULL AND ReviewedAt IS NULL AND RejectionReason IS NULL) OR (Status = 'Approved' AND ReviewedByUserId IS NOT NULL AND ReviewedAt IS NOT NULL AND RejectionReason IS NULL) OR (Status = 'Rejected' AND ReviewedByUserId IS NOT NULL AND ReviewedAt IS NOT NULL AND RejectionReason IS NOT NULL)),
    CONSTRAINT "FK_Claims_FoundItems_FoundItemId" FOREIGN KEY ("FoundItemId") REFERENCES "FoundItems" ("FoundItemId"),
    CONSTRAINT "FK_Claims_Users_ClaimantUserId" FOREIGN KEY ("ClaimantUserId") REFERENCES "Users" ("UserId"),
    CONSTRAINT "FK_Claims_Users_ReviewedByUserId" FOREIGN KEY ("ReviewedByUserId") REFERENCES "Users" ("UserId")
);

CREATE TABLE "Matches" (
    "MatchId" INTEGER NOT NULL CONSTRAINT "PK_Matches" PRIMARY KEY AUTOINCREMENT,
    "LostReportId" INTEGER NOT NULL,
    "FoundItemId" INTEGER NOT NULL,
    "MatchedByUserId" INTEGER NOT NULL,
    "MatchedAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    CONSTRAINT "FK_Matches_FoundItems_FoundItemId" FOREIGN KEY ("FoundItemId") REFERENCES "FoundItems" ("FoundItemId"),
    CONSTRAINT "FK_Matches_LostReports_LostReportId" FOREIGN KEY ("LostReportId") REFERENCES "LostReports" ("LostReportId"),
    CONSTRAINT "FK_Matches_Users_MatchedByUserId" FOREIGN KEY ("MatchedByUserId") REFERENCES "Users" ("UserId")
);

CREATE TABLE "Handovers" (
    "HandoverId" INTEGER NOT NULL CONSTRAINT "PK_Handovers" PRIMARY KEY AUTOINCREMENT,
    "ClaimId" INTEGER NOT NULL,
    "HandedByUserId" INTEGER NOT NULL,
    "IdDocumentType" TEXT NOT NULL,
    "IdDocumentNumber" TEXT NOT NULL,
    "Notes" TEXT NULL,
    "HandedOverAt" TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
    CONSTRAINT "FK_Handovers_Claims_ClaimId" FOREIGN KEY ("ClaimId") REFERENCES "Claims" ("ClaimId"),
    CONSTRAINT "FK_Handovers_Users_HandedByUserId" FOREIGN KEY ("HandedByUserId") REFERENCES "Users" ("UserId")
);

CREATE UNIQUE INDEX "IX_CampusLocations_LocationName" ON "CampusLocations" ("LocationName");

CREATE INDEX "IX_Claims_ClaimantUserId" ON "Claims" ("ClaimantUserId");

CREATE INDEX "IX_Claims_ReviewedByUserId" ON "Claims" ("ReviewedByUserId");

CREATE UNIQUE INDEX "UX_Claims_ActivePerUser" ON "Claims" ("FoundItemId", "ClaimantUserId") WHERE Status IN ('Pending','Approved');

CREATE UNIQUE INDEX "UX_Claims_OneApproved" ON "Claims" ("FoundItemId") WHERE Status = 'Approved';

CREATE INDEX "IX_FoundItems_CategoryId" ON "FoundItems" ("CategoryId");

CREATE INDEX "IX_FoundItems_CheckedByUserId" ON "FoundItems" ("CheckedByUserId");

CREATE INDEX "IX_FoundItems_FoundByUserId" ON "FoundItems" ("FoundByUserId");

CREATE INDEX "IX_FoundItems_LocationId" ON "FoundItems" ("LocationId");

CREATE UNIQUE INDEX "IX_FoundItems_ReferenceCode" ON "FoundItems" ("ReferenceCode");

CREATE INDEX "IX_FoundItems_Status_CategoryId_LocationId_DateFound" ON "FoundItems" ("Status", "CategoryId", "LocationId", "DateFound");

CREATE UNIQUE INDEX "IX_Handovers_ClaimId" ON "Handovers" ("ClaimId");

CREATE INDEX "IX_Handovers_HandedByUserId" ON "Handovers" ("HandedByUserId");

CREATE UNIQUE INDEX "IX_ItemCategories_CategoryName" ON "ItemCategories" ("CategoryName");

CREATE INDEX "IX_LostReports_CategoryId" ON "LostReports" ("CategoryId");

CREATE INDEX "IX_LostReports_LocationId" ON "LostReports" ("LocationId");

CREATE UNIQUE INDEX "IX_LostReports_ReferenceCode" ON "LostReports" ("ReferenceCode");

CREATE INDEX "IX_LostReports_ReporterUserId" ON "LostReports" ("ReporterUserId");

CREATE INDEX "IX_LostReports_Status_CategoryId_LocationId_DateLost" ON "LostReports" ("Status", "CategoryId", "LocationId", "DateLost");

CREATE UNIQUE INDEX "IX_Matches_FoundItemId" ON "Matches" ("FoundItemId");

CREATE UNIQUE INDEX "IX_Matches_LostReportId" ON "Matches" ("LostReportId");

CREATE INDEX "IX_Matches_MatchedByUserId" ON "Matches" ("MatchedByUserId");

CREATE UNIQUE INDEX "IX_Roles_RoleName" ON "Roles" ("RoleName");

CREATE UNIQUE INDEX "IX_Users_Email" ON "Users" ("Email");

CREATE INDEX "IX_Users_RoleId" ON "Users" ("RoleId");

INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
VALUES ('20261222123357_InitialCreate', '8.0.11');

COMMIT;

