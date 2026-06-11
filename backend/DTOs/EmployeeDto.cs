using System;

namespace LMS.Backend.DTOs
{
    public class EmployeeDto
    {
        public string Id { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string? Designation { get; set; }
        public string? DepartmentId { get; set; }
        public string? DepartmentName { get; set; }
        public string? Avatar { get; set; }
        public DateTime JoinDate { get; set; }
        public bool IsActive { get; set; }
    }

    public class EmployeeUpdateDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Designation { get; set; }
        public string? DepartmentId { get; set; }
        public string? Avatar { get; set; }
    }
}
