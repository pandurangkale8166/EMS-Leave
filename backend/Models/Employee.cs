using System;

namespace LMS.Backend.Models
{
    public class Employee
    {
        public string Id { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "employee"; // "admin" or "employee"
        public string? Designation { get; set; }
        public string? DepartmentId { get; set; }
        public string? Avatar { get; set; }
        public DateTime JoinDate { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Property
        public Department? Department { get; set; }
    }
}
