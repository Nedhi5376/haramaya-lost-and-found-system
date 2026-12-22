// Entity: Role (Campus User, Lost & Found Officer, System Administrator)
namespace LostAndFound.Api.Models;

public class Role
{
    public int RoleId { get; set; }
    public string RoleName { get; set; } = string.Empty;

    public ICollection<User> Users { get; set; } = new List<User>();
}