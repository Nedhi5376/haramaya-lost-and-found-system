using LostAndFound.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Data;

public static class DemoDataSeeder
{
    private const string DemoPassword = "Demo@123";

    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var now = DateTime.UtcNow;
        var today = DateOnly.FromDateTime(now);

        string[] categoryNames =
        [
            "Electronics",
            "Student ID & Documents",
            "Books & Notebooks",
            "Keys",
            "Bags & Wallets",
            "Clothing & Accessories"
        ];

        var categories = await context.ItemCategories.ToDictionaryAsync(c => c.CategoryName);
        foreach (var name in categoryNames)
        {
            if (!categories.ContainsKey(name))
            {
                var category = new ItemCategory
                {
                    CategoryName = name,
                    IsActive = true,
                    CreatedAt = now
                };
                context.ItemCategories.Add(category);
                categories[name] = category;
            }
        }
        await context.SaveChangesAsync();

        string[] locationNames =
        [
            "Main Library",
            "Central Cafeteria",
            "College of Computing & Informatics (CCI)",
            "Student Union Hall",
            "Dormitory Block 12",
            "Main Gate Security Post"
        ];

        var locations = await context.CampusLocations.ToDictionaryAsync(l => l.LocationName);
        foreach (var name in locationNames)
        {
            if (!locations.ContainsKey(name))
            {
                var location = new CampusLocation
                {
                    LocationName = name,
                    IsActive = true,
                    CreatedAt = now
                };
                context.CampusLocations.Add(location);
                locations[name] = location;
            }
        }
        await context.SaveChangesAsync();

        var officerRole = await context.Roles.FirstAsync(r => r.RoleName == "Lost & Found Officer");
        var campusRole = await context.Roles.FirstAsync(r => r.RoleName == "Campus User");
        var users = await context.Users.ToDictionaryAsync(u => u.Email);

        async Task<User> EnsureUserAsync(string email, string fullName, string phoneNumber, Role role)
        {
            if (users.TryGetValue(email, out var existing))
                return existing;

            var user = new User
            {
                RoleId = role.RoleId,
                FullName = fullName,
                Email = email,
                PhoneNumber = phoneNumber,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(DemoPassword),
                IsActive = true,
                CreatedAt = now
            };
            context.Users.Add(user);
            await context.SaveChangesAsync();
            users[email] = user;
            return user;
        }

        var officer = await EnsureUserAsync(
            "officer@haramaya.edu.et", "Lost & Found Officer", "+251900000001", officerRole);
        var abebe = await EnsureUserAsync(
            "abebe.demo@haramaya.edu.et", "Abebe Kebede", "+251900000002", campusRole);
        var chaltu = await EnsureUserAsync(
            "chaltu.demo@haramaya.edu.et", "Chaltu Bekele", "+251900000003", campusRole);

        var lostReportSeeds = new[]
        {
            new
            {
                ReferenceCode = "LR-DEMO-0001",
                Title = "Silver HP Laptop Charger",
                Description = "Silver HP 65W laptop charger left near a reading table.",
                Category = "Electronics",
                Location = "Main Library",
                DateLost = today.AddDays(-5),
                Reporter = abebe
            },
            new
            {
                ReferenceCode = "LR-DEMO-0002",
                Title = "Haramaya University Student ID",
                Description = "Student ID card with a blue lanyard lost near the main gate.",
                Category = "Student ID & Documents",
                Location = "Main Gate Security Post",
                DateLost = today.AddDays(-2),
                Reporter = chaltu
            },
            new
            {
                ReferenceCode = "LR-DEMO-0003",
                Title = "Operating Systems Notebook",
                Description = "Spiral notebook with Operating Systems notes and diagrams.",
                Category = "Books & Notebooks",
                Location = "Main Library",
                DateLost = today.AddDays(-7),
                Reporter = abebe
            }
        };

        foreach (var seed in lostReportSeeds)
        {
            if (await context.LostReports.AnyAsync(lr => lr.ReferenceCode == seed.ReferenceCode))
                continue;

            context.LostReports.Add(new LostReport
            {
                ReferenceCode = seed.ReferenceCode,
                ReporterUserId = seed.Reporter.UserId,
                CategoryId = categories[seed.Category].CategoryId,
                LocationId = locations[seed.Location].LocationId,
                Title = seed.Title,
                Description = seed.Description,
                DateLost = seed.DateLost,
                Status = "Open",
                CreatedAt = now,
                UpdatedAt = now
            });
        }
        await context.SaveChangesAsync();

        var foundItemSeeds = new[]
        {
            new
            {
                ReferenceCode = "FI-DEMO-0001",
                Title = "HP Laptop Power Adapter",
                PublicDescription = "Black HP 65W power adapter found in the CCI computer lab.",
                PrivateDetails = (string?)"Small white tape with initials AK near the plug.",
                Category = "Electronics",
                Location = "College of Computing & Informatics (CCI)",
                DateFound = today.AddDays(-1),
                Status = "Pending Verification",
                StorageBinCode = (string?)null,
                CheckedByUserId = (int?)null,
                CheckedAt = (DateTime?)null,
                FoundBy = chaltu,
                CreatedAt = now
            },
            new
            {
                ReferenceCode = "FI-DEMO-0002",
                Title = "Bunch of 3 Silver Keys",
                PublicDescription = "Bunch of three silver keys on a blue key ring found near the student union entrance.",
                PrivateDetails = (string?)null,
                Category = "Keys",
                Location = "Student Union Hall",
                DateFound = today.AddDays(-3),
                Status = "Available",
                StorageBinCode = (string?)"BIN-A12",
                CheckedByUserId = (int?)officer.UserId,
                CheckedAt = (DateTime?)now,
                FoundBy = abebe,
                CreatedAt = now
            },
            new
            {
                ReferenceCode = "FI-DEMO-0003",
                Title = "Navy Blue Canvas Backpack",
                PublicDescription = "Navy blue canvas backpack left in the main library reading area.",
                PrivateDetails = (string?)"A red notebook and a water bottle inside.",
                Category = "Bags & Wallets",
                Location = "Main Library",
                DateFound = today.AddDays(-45),
                Status = "Available",
                StorageBinCode = (string?)"BIN-C04",
                CheckedByUserId = (int?)officer.UserId,
                CheckedAt = (DateTime?)now.AddDays(-44),
                FoundBy = chaltu,
                CreatedAt = now.AddDays(-45)
            }
        };

        foreach (var seed in foundItemSeeds)
        {
            if (await context.FoundItems.AnyAsync(fi => fi.ReferenceCode == seed.ReferenceCode))
                continue;

            context.FoundItems.Add(new FoundItem
            {
                ReferenceCode = seed.ReferenceCode,
                FoundByUserId = seed.FoundBy.UserId,
                CategoryId = categories[seed.Category].CategoryId,
                LocationId = locations[seed.Location].LocationId,
                Title = seed.Title,
                PublicDescription = seed.PublicDescription,
                PrivateDetails = seed.PrivateDetails,
                DateFound = seed.DateFound,
                Status = seed.Status,
                StorageBinCode = seed.StorageBinCode,
                CheckedByUserId = seed.CheckedByUserId,
                CheckedAt = seed.CheckedAt,
                RejectionNote = null,
                CreatedAt = seed.CreatedAt
            });
        }
        await context.SaveChangesAsync();
    }
}
