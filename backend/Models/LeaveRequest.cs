using System;

namespace LMS.Backend.Models
{
    public class LeaveRequest
    {
        public string Id { get; set; } = string.Empty;
        public string EmployeeId { get; set; } = string.Empty;
        public string LeaveType { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public int Days { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = "pending"; // "pending", "approved", "rejected"
        public DateTime AppliedOn { get; set; } = DateTime.UtcNow.Date;
        public string? AdminComment { get; set; }
        public string? AttachmentName { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Property
        public Employee? Employee { get; set; }
    }
}
