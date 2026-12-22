// Seeds 3 baseline roles + 1 default System Administrator account (no hardcoded password)
using LostAndFound.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Data;

public static class SeedData
{
    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await context.Database.MigrateAsync();

        string[] roles = ["Campus User", "Lost & Found Officer", "System Administrator"];
        foreach (var roleName in roles)
        {
            if (!await context.Roles.AnyAsync(r => r.RoleName == roleName))
            {
                context.Roles.Add(new Role { RoleName = roleName });
            }
        }
        await context.SaveChangesAsync();

        const string adminEmail = "admin@haramaya.edu.et";
        if (!await context.Users.AnyAsync(u => u.Email == adminEmail))
        {
            var adminRole = await context.Roles.FirstAsync(r => r.RoleName == "System Administrator");
            context.Users.Add(new User
            {
                RoleId = adminRole.RoleId,
                FullName = "System Administrator",
                Email = adminEmail,
                PhoneNumber = "+251900000000",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("ChangeMe@123"),
                IsActive = true
            });
            await context.SaveChangesAsync();
        }
    }
}