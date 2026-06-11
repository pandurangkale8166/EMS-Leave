using System;
using System.Collections.Generic;

namespace LMS.Backend.DTOs
{
    public class DashboardSummaryDto
    {
        public int TotalLeaves { get; set; }
        public int RemainingLeaves { get; set; }
        public int PendingRequests { get; set; }
        public int ApprovedLeaves { get; set; }
        public List<LeaveBalanceDto> Balances { get; set; } = new();
        public List<LeaveTrendDto> Trends { get; set; } = new();
        public List<CalendarLeaveDto> Calendar { get; set; } = new();
    }

    public class LeaveTrendDto
    {
        public string Month { get; set; } = string.Empty; // e.g., "Jan", "Feb"
        public int ApprovedCount { get; set; }
        public int RejectedCount { get; set; }
    }

    public class CalendarLeaveDto
    {
        public string Id { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string LeaveType { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public int Days { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}
