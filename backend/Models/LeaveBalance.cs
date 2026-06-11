namespace LMS.Backend.Models
{
    public class LeaveBalance
    {
        public string EmployeeId { get; set; } = string.Empty;
        public string LeaveType { get; set; } = string.Empty;
        public int Allotted { get; set; }
        public int Used { get; set; }
        public int Remaining { get; set; } // Computed in DB (Allotted - Used)

        // Navigation property for employee if needed
        public Employee? Employee { get; set; }
    }
}
