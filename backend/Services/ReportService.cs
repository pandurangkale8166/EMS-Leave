using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LMS.Backend.Data;
using LMS.Backend.DTOs;

namespace LMS.Backend.Services
{
    public class ReportService
    {
        private readonly ApplicationDbContext _context;

        public ReportService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<LeaveTrendDto>> GetLeaveTrendAsync(string employeeId)
        {
            var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
            var requests = await _context.LeaveRequests
                .Where(r => r.EmployeeId == employeeId && r.AppliedOn >= sixMonthsAgo)
                .ToListAsync();

            var trends = new List<LeaveTrendDto>();
            for (int i = 5; i >= 0; i--)
            {
                var monthDate = DateTime.UtcNow.AddMonths(-i);
                var monthName = monthDate.ToString("MMM");
                var monthRequests = requests
                    .Where(r => r.AppliedOn.Month == monthDate.Month && r.AppliedOn.Year == monthDate.Year)
                    .ToList();

                trends.Add(new LeaveTrendDto
                {
                    Month = monthName,
                    ApprovedCount = monthRequests.Count(r => r.Status.ToLower() == "approved"),
                    RejectedCount = monthRequests.Count(r => r.Status.ToLower() == "rejected")
                });
            }

            return trends;
        }
    }
}
