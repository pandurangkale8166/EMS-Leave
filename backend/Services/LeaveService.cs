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
    public class LeaveService
    {
        private readonly ApplicationDbContext _context;

        public LeaveService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<LeaveBalanceDto>> GetBalancesAsync(string employeeId)
        {
            var balances = await _context.LeaveBalances
                .Where(b => b.EmployeeId == employeeId)
                .ToListAsync();

            if (balances.Count == 0)
            {
                // Fallback to defaults from the LeaveTypes table if none exist in the database yet
                var activeLeaveTypes = await _context.LeaveTypes.Where(lt => lt.IsActive).ToListAsync();
                return activeLeaveTypes.Select(lt => new LeaveBalanceDto
                {
                    LeaveType = lt.Name,
                    Allotted = lt.DefaultAllotted,
                    Used = 0,
                    Remaining = lt.DefaultAllotted
                }).ToList();
            }

            return balances.Select(b => new LeaveBalanceDto
            {
                LeaveType = b.LeaveType,
                Allotted = b.Allotted,
                Used = b.Used,
                Remaining = b.Remaining
            }).ToList();
        }

        public async Task<LeaveRequestDto?> ApplyLeaveAsync(LeaveRequestApplyDto applyDto)
        {
            // Validate employee exists
            var employeeExists = await _context.Employees.AnyAsync(e => e.Id == applyDto.EmployeeId);
            if (!employeeExists) return null;

            // Validate leave balance before applying
            var balances = await GetBalancesAsync(applyDto.EmployeeId);
            var targetBalance = balances.FirstOrDefault(b => b.LeaveType.ToLower() == applyDto.LeaveType.ToLower());

            if (targetBalance == null)
            {
                throw new InvalidOperationException($"Leave type '{applyDto.LeaveType}' is not valid or not allocated.");
            }

            if (targetBalance.Remaining < applyDto.Days)
            {
                throw new InvalidOperationException($"Insufficient leave balance for {applyDto.LeaveType}. Requested: {applyDto.Days} days, Remaining: {targetBalance.Remaining} days.");
            }

            var request = new LeaveRequest
            {
                Id = "LR" + new Random().Next(10000, 99999),
                EmployeeId = applyDto.EmployeeId,
                LeaveType = targetBalance.LeaveType, // Use DB matched name
                FromDate = applyDto.FromDate.Date,
                ToDate = applyDto.ToDate.Date,
                Days = applyDto.Days,
                Reason = applyDto.Reason,
                Status = "pending",
                AppliedOn = DateTime.UtcNow.Date,
                AttachmentName = applyDto.AttachmentName,
                CreatedAt = DateTime.UtcNow
            };

            _context.LeaveRequests.Add(request);
            await _context.SaveChangesAsync();

            // Fetch fully populated
            var savedRequest = await _context.LeaveRequests
                .Include(r => r.Employee)
                .FirstOrDefaultAsync(r => r.Id == request.Id);

            return savedRequest != null ? MapToDto(savedRequest) : null;
        }

        public async Task<List<LeaveRequestDto>> GetLeaveHistoryAsync(string employeeId)
        {
            var requests = await _context.LeaveRequests
                .Include(r => r.Employee)
                .Where(r => r.EmployeeId == employeeId)
                .OrderByDescending(r => r.AppliedOn)
                .ToListAsync();

            return requests.Select(MapToDto).ToList();
        }

        public async Task<List<LeaveRequestDto>> GetPendingRequestsAsync()
        {
            var requests = await _context.LeaveRequests
                .Include(r => r.Employee)
                .Where(r => r.Status.ToLower() == "pending")
                .OrderByDescending(r => r.AppliedOn)
                .ToListAsync();

            return requests.Select(MapToDto).ToList();
        }

        public async Task<LeaveRequestDto?> ApproveLeaveAsync(string id)
        {
            var req = await _context.LeaveRequests
                .Include(r => r.Employee)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null || req.Status.ToLower() != "pending") return null;

            req.Status = "approved";

            // Deduct from LeaveBalance
            var balance = await _context.LeaveBalances
                .FirstOrDefaultAsync(b => b.EmployeeId == req.EmployeeId && b.LeaveType == req.LeaveType);

            if (balance != null)
            {
                balance.Used += req.Days;
            }

            await _context.SaveChangesAsync();
            return MapToDto(req);
        }

        public async Task<LeaveRequestDto?> RejectLeaveAsync(string id, string adminComment)
        {
            var req = await _context.LeaveRequests
                .Include(r => r.Employee)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null || req.Status.ToLower() != "pending") return null;

            req.Status = "rejected";
            req.AdminComment = adminComment;

            await _context.SaveChangesAsync();
            return MapToDto(req);
        }

        private LeaveRequestDto MapToDto(LeaveRequest r)
        {
            return new LeaveRequestDto
            {
                Id = r.Id,
                EmployeeId = r.EmployeeId,
                EmployeeName = r.Employee?.Name ?? string.Empty,
                LeaveType = r.LeaveType,
                FromDate = r.FromDate,
                ToDate = r.ToDate,
                Days = r.Days,
                Reason = r.Reason,
                Status = r.Status,
                AppliedOn = r.AppliedOn,
                AdminComment = r.AdminComment,
                AttachmentName = r.AttachmentName
            };
        }
    }
}
