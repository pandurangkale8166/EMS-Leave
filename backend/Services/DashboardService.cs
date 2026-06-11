using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LMS.Backend.Data;
using LMS.Backend.DTOs;
using LMS.Backend.Models;

namespace LMS.Backend.Services
{
    public class DashboardService
    {
        private readonly ApplicationDbContext _context;
        private readonly LeaveService _leaveService;

        public DashboardService(ApplicationDbContext context, LeaveService leaveService)
        {
            _context = context;
            _leaveService = leaveService;
        }

        public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(string employeeId)
        {
            // 1. Get Balances
            var balances = await _leaveService.GetBalancesAsync(employeeId);
            int totalLeaves = balances.Sum(b => b.Allotted);
            int remainingLeaves = balances.Sum(b => b.Remaining);

            // 2. Counts of Requests
            var employeeRequests = await _context.LeaveRequests
                .Where(r => r.EmployeeId == employeeId)
                .ToListAsync();

            int pendingRequests = employeeRequests.Count(r => r.Status.ToLower() == "pending");
            
            // Total approved leave days
            int approvedLeaves = employeeRequests
                .Where(r => r.Status.ToLower() == "approved")
                .Sum(r => r.Days);

            // 3. Compiling Leave Trend Graph Data (Last 6 Months)
            var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
            var trendRequests = employeeRequests
                .Where(r => r.AppliedOn >= sixMonthsAgo)
                .ToList();

            // Prepare list of last 6 months in order
            var trends = new List<LeaveTrendDto>();
            for (int i = 5; i >= 0; i--)
            {
                var monthDate = DateTime.UtcNow.AddMonths(-i);
                var monthName = monthDate.ToString("MMM");
                var monthRequests = trendRequests
                    .Where(r => r.AppliedOn.Month == monthDate.Month && r.AppliedOn.Year == monthDate.Year)
                    .ToList();

                trends.Add(new LeaveTrendDto
                {
                    Month = monthName,
                    ApprovedCount = monthRequests.Count(r => r.Status.ToLower() == "approved"),
                    RejectedCount = monthRequests.Count(r => r.Status.ToLower() == "rejected")
                });
            }

            // 4. Compiling Calendar Leave Data (Approved leaves of all employees to facilitate scheduling)
            var approvedCalendarLeaves = await _context.LeaveRequests
                .Include(r => r.Employee)
                .Where(r => r.Status.ToLower() == "approved" && r.ToDate >= DateTime.UtcNow.AddMonths(-1))
                .OrderBy(r => r.FromDate)
                .ToListAsync();

            var calendar = approvedCalendarLeaves.Select(r => new CalendarLeaveDto
            {
                Id = r.Id,
                EmployeeName = r.Employee?.Name ?? "Employee",
                LeaveType = r.LeaveType,
                FromDate = r.FromDate,
                ToDate = r.ToDate,
                Days = r.Days,
                Status = r.Status
            }).ToList();

            return new DashboardSummaryDto
            {
                TotalLeaves = totalLeaves,
                RemainingLeaves = remainingLeaves,
                PendingRequests = pendingRequests,
                ApprovedLeaves = approvedLeaves,
                Balances = balances,
                Trends = trends,
                Calendar = calendar
            };
        }
    }
}
