namespace LMS.Backend.Models
{
    public class LeaveType
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public int DefaultAllotted { get; set; } = 6;
        public bool IsActive { get; set; } = true;
    }
}
