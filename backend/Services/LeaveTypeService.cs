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
    public class LeaveTypeService
    {
        private readonly ApplicationDbContext _context;

        public LeaveTypeService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<LeaveTypeDto>> GetAllAsync()
        {
            var types = await _context.LeaveTypes.ToListAsync();
            return types.Select(MapToDto).ToList();
        }

        public async Task<LeaveTypeDto?> GetByIdAsync(string id)
        {
            var type = await _context.LeaveTypes.FindAsync(id);
            return type != null ? MapToDto(type) : null;
        }

        public async Task<LeaveTypeDto> CreateAsync(LeaveTypeDto dto)
        {
            var type = new LeaveType
            {
                Id = string.IsNullOrEmpty(dto.Id) ? "LT" + new Random().Next(10, 99) : dto.Id,
                Name = dto.Name,
                DefaultAllotted = dto.DefaultAllotted,
                IsActive = dto.IsActive
            };

            _context.LeaveTypes.Add(type);

            // Dynamically propagate the new leave type to all existing active employees' balances
            var activeEmployees = await _context.Employees.Where(e => e.IsActive).ToListAsync();
            foreach (var employee in activeEmployees)
            {
                var balanceExists = await _context.LeaveBalances.AnyAsync(b => b.EmployeeId == employee.Id && b.LeaveType == type.Name);
                if (!balanceExists)
                {
                    _context.LeaveBalances.Add(new LeaveBalance
                    {
                        EmployeeId = employee.Id,
                        LeaveType = type.Name,
                        Allotted = type.DefaultAllotted,
                        Used = 0
                    });
                }
            }

            await _context.SaveChangesAsync();
            return MapToDto(type);
        }

        public async Task<LeaveTypeDto?> UpdateAsync(string id, LeaveTypeDto dto)
        {
            var type = await _context.LeaveTypes.FindAsync(id);
            if (type == null) return null;

            var oldName = type.Name;
            type.Name = dto.Name;
            type.DefaultAllotted = dto.DefaultAllotted;
            type.IsActive = dto.IsActive;

            // If the name changed, we need to update LeaveBalances and LeaveRequests that referenced the old name
            if (oldName != dto.Name)
            {
                var balances = await _context.LeaveBalances.Where(b => b.LeaveType == oldName).ToListAsync();
                foreach (var b in balances)
                {
                    // Create a new balance since LeaveType is part of the composite primary key
                    _context.LeaveBalances.Add(new LeaveBalance
                    {
                        EmployeeId = b.EmployeeId,
                        LeaveType = dto.Name,
                        Allotted = b.Allotted,
                        Used = b.Used
                    });
                    _context.LeaveBalances.Remove(b);
                }

                var requests = await _context.LeaveRequests.Where(r => r.LeaveType == oldName).ToListAsync();
                foreach (var r in requests)
                {
                    r.LeaveType = dto.Name;
                }
            }

            await _context.SaveChangesAsync();
            return MapToDto(type);
        }

        public async Task<bool> DeleteAsync(string id)
        {
            var type = await _context.LeaveTypes.FindAsync(id);
            if (type == null) return false;

            _context.LeaveTypes.Remove(type);
            await _context.SaveChangesAsync();
            return true;
        }

        private LeaveTypeDto MapToDto(LeaveType type)
        {
            return new LeaveTypeDto
            {
                Id = type.Id,
                Name = type.Name,
                DefaultAllotted = type.DefaultAllotted,
                IsActive = type.IsActive
            };
        }
    }
}
