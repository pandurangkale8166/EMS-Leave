using System;

namespace LMS.Backend.DTOs
{
    public class LeaveTypeDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public int DefaultAllotted { get; set; } = 6;
        public bool IsActive { get; set; } = true;
    }

    public class LeaveRequestApplyDto
    {
        public string EmployeeId { get; set; } = string.Empty;
        public string LeaveType { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public int Days { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string? AttachmentName { get; set; }
    }

    public class LeaveRequestDto
    {
        public string Id { get; set; } = string.Empty;
        public string EmployeeId { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string LeaveType { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public int Days { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = "pending";
        public DateTime AppliedOn { get; set; }
        public string? AdminComment { get; set; }
        public string? AttachmentName { get; set; }
    }

    public class LeaveBalanceDto
    {
        public string LeaveType { get; set; } = string.Empty;
        public int Allotted { get; set; }
        public int Used { get; set; }
        public int Remaining { get; set; }
    }

    public class LeaveRequestActionDto
    {
        public string? AdminComment { get; set; }
    }
}
