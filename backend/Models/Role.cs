namespace LMS.Backend.Models
{
    public class Role
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty; // e.g., "admin", "employee"
        public string Description { get; set; } = string.Empty;
    }
}
