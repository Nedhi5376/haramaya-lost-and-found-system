using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Auth;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Models;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly JwtTokenHelper _jwt;

    public AuthService(AppDbContext db, JwtTokenHelper jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    public async Task<UserSummaryDto> RegisterAsync(RegisterRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == email))
            throw new AppException("Email is already registered.", StatusCodes.Status409Conflict);

        var campusRole = await _db.Roles.FirstAsync(r => r.RoleName == "Campus User");

        var user = new User
        {
            RoleId = campusRole.RoleId,
            FullName = request.FullName.Trim(),
            Email = email,
            PhoneNumber = request.PhoneNumber.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            IsActive = true
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return new UserSummaryDto
        {
            UserId = user.UserId,
            FullName = user.FullName,
            Email = user.Email,
            RoleName = campusRole.RoleName
        };
    }

    public async Task<LoginResponseDto> LoginAsync(LoginRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user is null || !user.IsActive || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new AppException("Invalid email or password.", StatusCodes.Status401Unauthorized);

        var (token, expiresAt) = _jwt.GenerateToken(user, user.Role.RoleName);

        return new LoginResponseDto
        {
            Token = token,
            ExpiresAt = expiresAt,
            User = new UserSummaryDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                RoleName = user.Role.RoleName
            }
        };
    }
}
