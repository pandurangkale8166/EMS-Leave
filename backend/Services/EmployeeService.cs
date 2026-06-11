using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LMS.Backend.Data;
using LMS.Backend.DTOs;
using LMS.Backend.Models;

namespace LMS.Backend.Services
{
    public class EmployeeService
    {
        private readonly ApplicationDbContext _context;

        public EmployeeService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<EmployeeDto?> GetByIdAsync(string id)
        {
            var emp = await _context.Employees
                .Include(e => e.Department)
                .FirstOrDefaultAsync(e => e.Id == id);

            return emp != null ? MapToDto(emp) : null;
        }

        public async Task<EmployeeDto?> UpdateAsync(string id, EmployeeUpdateDto dto)
        {
            var emp = await _context.Employees
                .Include(e => e.Department)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (emp == null) return null;

            emp.Name = dto.Name;
            emp.Designation = dto.Designation;
            emp.Avatar = dto.Avatar;

            if (!string.IsNullOrEmpty(dto.DepartmentId))
            {
                var deptExists = await _context.Departments.AnyAsync(d => d.Id == dto.DepartmentId);
                if (deptExists)
                {
                    emp.DepartmentId = dto.DepartmentId;
                }
            }

            await _context.SaveChangesAsync();

            // Refresh navigation property
            await _context.Entry(emp).Reference(e => e.Department).LoadAsync();

            return MapToDto(emp);
        }

        private EmployeeDto MapToDto(Employee e)
        {
            return new EmployeeDto
            {
                Id = e.Id,
                Email = e.Email,
                Name = e.Name,
                Role = e.Role,
                Designation = e.Designation,
                DepartmentId = e.DepartmentId,
                DepartmentName = e.Department?.Name,
                Avatar = e.Avatar,
                JoinDate = e.JoinDate,
                IsActive = e.IsActive
            };
        }
    }
}
