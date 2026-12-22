// EF Core DbContext: 9 DbSets, 16 FKs (ON DELETE NO ACTION), CHECKs, filtered unique indexes
using LostAndFound.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();
    public DbSet<ItemCategory> ItemCategories => Set<ItemCategory>();
    public DbSet<CampusLocation> CampusLocations => Set<CampusLocation>();
    public DbSet<LostReport> LostReports => Set<LostReport>();
    public DbSet<FoundItem> FoundItems => Set<FoundItem>();
    public DbSet<Match> Matches => Set<Match>();
    public DbSet<Claim> Claims => Set<Claim>();
    public DbSet<Handover> Handovers => Set<Handover>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. Roles
        modelBuilder.Entity<Role>(e =>
        {
            e.ToTable("Roles");
            e.HasKey(r => r.RoleId);
            e.Property(r => r.RoleName).HasMaxLength(50).IsRequired();
            e.HasIndex(r => r.RoleName).IsUnique();
        });

        // 2. Users
        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("Users");
            e.HasKey(u => u.UserId);
            e.Property(u => u.FullName).HasMaxLength(120).IsRequired();
            e.Property(u => u.Email).HasMaxLength(150).IsRequired();
            e.Property(u => u.PhoneNumber).HasMaxLength(25).IsRequired();
            e.Property(u => u.PasswordHash).HasMaxLength(255).IsRequired();
            e.Property(u => u.IsActive).HasDefaultValue(true);
            e.Property(u => u.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(u => u.Email).IsUnique();

            e.HasOne(u => u.Role)
             .WithMany(r => r.Users)
             .HasForeignKey(u => u.RoleId)
             .OnDelete(DeleteBehavior.NoAction);
        });

        // 3. ItemCategories
        modelBuilder.Entity<ItemCategory>(e =>
        {
            e.ToTable("ItemCategories");
            e.HasKey(c => c.CategoryId);
            e.Property(c => c.CategoryName).HasMaxLength(100).IsRequired();
            e.Property(c => c.IsActive).HasDefaultValue(true);
            e.Property(c => c.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(c => c.CategoryName).IsUnique();
        });

        // 4. CampusLocations
        modelBuilder.Entity<CampusLocation>(e =>
        {
            e.ToTable("CampusLocations");
            e.HasKey(l => l.LocationId);
            e.Property(l => l.LocationName).HasMaxLength(120).IsRequired();
            e.Property(l => l.IsActive).HasDefaultValue(true);
            e.Property(l => l.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(l => l.LocationName).IsUnique();
        });

        // 5. LostReports
        modelBuilder.Entity<LostReport>(e =>
        {
            e.ToTable("LostReports", t =>
            {
                t.HasCheckConstraint("CK_LostReports_Status",
                    "Status IN ('Open','Matched','Resolved','Cancelled')");
                t.HasCheckConstraint("CK_LostReports_PhotoAll",
                    "(PhotoPath IS NULL AND PhotoContentType IS NULL AND PhotoSizeBytes IS NULL) OR " +
                    "(PhotoPath IS NOT NULL AND PhotoContentType IN ('image/jpeg','image/png') AND PhotoSizeBytes BETWEEN 1 AND 2097152)");
            });

            e.HasKey(lr => lr.LostReportId);
            e.Property(lr => lr.ReferenceCode).HasMaxLength(30).IsRequired();
            e.Property(lr => lr.Title).HasMaxLength(100).IsRequired();
            e.Property(lr => lr.Description).HasMaxLength(1000).IsRequired();
            e.Property(lr => lr.DateLost).IsRequired();
            e.Property(lr => lr.PhotoPath).HasMaxLength(260);
            e.Property(lr => lr.PhotoContentType).HasMaxLength(50);
            e.Property(lr => lr.Status).HasMaxLength(30).HasDefaultValue("Open").IsRequired();
            e.Property(lr => lr.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            e.Property(lr => lr.UpdatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(lr => lr.ReferenceCode).IsUnique();
            e.HasIndex(lr => new { lr.Status, lr.CategoryId, lr.LocationId, lr.DateLost });

            e.HasOne(lr => lr.ReporterUser)
             .WithMany(u => u.LostReports)
             .HasForeignKey(lr => lr.ReporterUserId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(lr => lr.Category)
             .WithMany(c => c.LostReports)
             .HasForeignKey(lr => lr.CategoryId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(lr => lr.Location)
             .WithMany(l => l.LostReports)
             .HasForeignKey(lr => lr.LocationId)
             .OnDelete(DeleteBehavior.NoAction);
        });

        // 6. FoundItems
        modelBuilder.Entity<FoundItem>(e =>
        {
            e.ToTable("FoundItems", t =>
            {
                t.HasCheckConstraint("CK_FoundItems_Status",
                    "Status IN ('Pending Verification','Available','Claimed','Returned','Rejected')");
                t.HasCheckConstraint("CK_FoundItems_Workflow",
                    "(Status = 'Pending Verification' AND CheckedByUserId IS NULL AND CheckedAt IS NULL AND StorageBinCode IS NULL AND RejectionNote IS NULL) OR " +
                    "(Status IN ('Available','Claimed','Returned') AND CheckedByUserId IS NOT NULL AND CheckedAt IS NOT NULL AND StorageBinCode IS NOT NULL AND RejectionNote IS NULL) OR " +
                    "(Status = 'Rejected' AND CheckedByUserId IS NOT NULL AND CheckedAt IS NOT NULL AND RejectionNote IS NOT NULL)");
            });

            e.HasKey(fi => fi.FoundItemId);
            e.Property(fi => fi.ReferenceCode).HasMaxLength(30).IsRequired();
            e.Property(fi => fi.Title).HasMaxLength(100).IsRequired();
            e.Property(fi => fi.PublicDescription).HasMaxLength(1000).IsRequired();
            e.Property(fi => fi.PrivateDetails).HasMaxLength(1000);
            e.Property(fi => fi.DateFound).IsRequired();
            e.Property(fi => fi.Status).HasMaxLength(30).HasDefaultValue("Pending Verification").IsRequired();
            e.Property(fi => fi.StorageBinCode).HasMaxLength(40);
            e.Property(fi => fi.CheckedAt);
            e.Property(fi => fi.RejectionNote).HasMaxLength(500);
            e.Property(fi => fi.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(fi => fi.ReferenceCode).IsUnique();
            e.HasIndex(fi => new { fi.Status, fi.CategoryId, fi.LocationId, fi.DateFound });

            e.HasOne(fi => fi.FoundByUser)
             .WithMany(u => u.FoundItemsReported)
             .HasForeignKey(fi => fi.FoundByUserId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(fi => fi.CheckedByUser)
             .WithMany(u => u.FoundItemsChecked)
             .HasForeignKey(fi => fi.CheckedByUserId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(fi => fi.Category)
             .WithMany(c => c.FoundItems)
             .HasForeignKey(fi => fi.CategoryId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(fi => fi.Location)
             .WithMany(l => l.FoundItems)
             .HasForeignKey(fi => fi.LocationId)
             .OnDelete(DeleteBehavior.NoAction);
        });

        // 7. Matches
        modelBuilder.Entity<Match>(e =>
        {
            e.ToTable("Matches");
            e.HasKey(m => m.MatchId);
            e.Property(m => m.MatchedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(m => m.LostReportId).IsUnique();
            e.HasIndex(m => m.FoundItemId).IsUnique();

            e.HasOne(m => m.LostReport)
             .WithOne(lr => lr.Match)
             .HasForeignKey<Match>(m => m.LostReportId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(m => m.FoundItem)
             .WithOne(fi => fi.Match)
             .HasForeignKey<Match>(m => m.FoundItemId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(m => m.MatchedByUser)
             .WithMany(u => u.MatchesCreated)
             .HasForeignKey(m => m.MatchedByUserId)
             .OnDelete(DeleteBehavior.NoAction);
        });

        // 8. Claims
        modelBuilder.Entity<Claim>(e =>
        {
            e.ToTable("Claims", t =>
            {
                t.HasCheckConstraint("CK_Claims_Status",
                    "Status IN ('Pending','Approved','Rejected')");
                t.HasCheckConstraint("CK_Claims_ProofMinLen",
                    "length(ProofDescription) >= 15");
                t.HasCheckConstraint("CK_Claims_Workflow",
                    "(Status = 'Pending' AND ReviewedByUserId IS NULL AND ReviewedAt IS NULL AND RejectionReason IS NULL) OR " +
                    "(Status = 'Approved' AND ReviewedByUserId IS NOT NULL AND ReviewedAt IS NOT NULL AND RejectionReason IS NULL) OR " +
                    "(Status = 'Rejected' AND ReviewedByUserId IS NOT NULL AND ReviewedAt IS NOT NULL AND RejectionReason IS NOT NULL)");
            });

            e.HasKey(c => c.ClaimId);
            e.Property(c => c.ProofDescription).HasMaxLength(1000).IsRequired();
            e.Property(c => c.ContactPhone).HasMaxLength(25).IsRequired();
            e.Property(c => c.Status).HasMaxLength(20).HasDefaultValue("Pending").IsRequired();
            e.Property(c => c.SubmittedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            e.Property(c => c.ReviewedAt);
            e.Property(c => c.RejectionReason).HasMaxLength(500);

            // SQLite partial unique indexes (US-09 & US-10)
            e.HasIndex(c => new { c.FoundItemId, c.ClaimantUserId })
             .HasDatabaseName("UX_Claims_ActivePerUser")
             .HasFilter("Status IN ('Pending','Approved')")
             .IsUnique();

            e.HasIndex(c => c.FoundItemId)
             .HasDatabaseName("UX_Claims_OneApproved")
             .HasFilter("Status = 'Approved'")
             .IsUnique();

            e.HasOne(c => c.FoundItem)
             .WithMany(fi => fi.Claims)
             .HasForeignKey(c => c.FoundItemId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(c => c.ClaimantUser)
             .WithMany(u => u.ClaimsSubmitted)
             .HasForeignKey(c => c.ClaimantUserId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(c => c.ReviewedByUser)
             .WithMany(u => u.ClaimsReviewed)
             .HasForeignKey(c => c.ReviewedByUserId)
             .OnDelete(DeleteBehavior.NoAction);
        });

        // 9. Handovers
        modelBuilder.Entity<Handover>(e =>
        {
            e.ToTable("Handovers");
            e.HasKey(h => h.HandoverId);
            e.Property(h => h.IdDocumentType).HasMaxLength(50).IsRequired();
            e.Property(h => h.IdDocumentNumber).HasMaxLength(60).IsRequired();
            e.Property(h => h.Notes).HasMaxLength(500);
            e.Property(h => h.HandedOverAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

            e.HasIndex(h => h.ClaimId).IsUnique();

            e.HasOne(h => h.Claim)
             .WithOne(c => c.Handover)
             .HasForeignKey<Handover>(h => h.ClaimId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(h => h.HandedByUser)
             .WithMany(u => u.HandoversRecorded)
             .HasForeignKey(h => h.HandedByUserId)
             .OnDelete(DeleteBehavior.NoAction);
        });
    }
}