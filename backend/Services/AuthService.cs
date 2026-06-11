using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using LMS.Backend.Data;
using LMS.Backend.DTOs;
using LMS.Backend.Models;

namespace LMS.Backend.Services
{
    public class AuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<AuthResponseDto?> LoginAsync(LoginDto loginDto)
        {
            var hashedInput = HashPassword(loginDto.Password);
            var employee = await _context.Employees
                .Include(e => e.Department)
                .FirstOrDefaultAsync(e => e.Email.ToLower() == loginDto.Email.ToLower() && e.PasswordHash == hashedInput);

            if (employee == null || !employee.IsActive)
                return null;

            var token = GenerateJwtToken(employee);

            return new AuthResponseDto
            {
                Token = token,
                User = MapToUserDto(employee)
            };
        }

        public async Task<UserDto?> RegisterAsync(RegisterDto registerDto)
        {
            var exists = await _context.Employees.AnyAsync(e => e.Email.ToLower() == registerDto.Email.ToLower());
            if (exists) return null;

            // Resolve role
            var roleExists = await _context.Roles.AnyAsync(r => r.Name.ToLower() == registerDto.Role.ToLower());
            if (!roleExists)
            {
                // Verify standard roles and fallback
                registerDto.Role = "employee";
            }

            var employee = new Employee
            {
                Id = string.IsNullOrEmpty(registerDto.Id) ? "EMP" + new Random().Next(1000, 9999) : registerDto.Id,
                Email = registerDto.Email,
                Name = registerDto.Name,
                PasswordHash = HashPassword(registerDto.Password),
                Role = registerDto.Role.ToLower(),
                Designation = registerDto.Designation,
                DepartmentId = registerDto.DepartmentId,
                Avatar = registerDto.Avatar,
                JoinDate = registerDto.JoinDate,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _context.Employees.Add(employee);

            // Initialize default Leave Balances for the newly registered employee
            var leaveTypes = await _context.LeaveTypes.Where(lt => lt.IsActive).ToListAsync();
            foreach (var lt in leaveTypes)
            {
                _context.LeaveBalances.Add(new LeaveBalance
                {
                    EmployeeId = employee.Id,
                    LeaveType = lt.Name,
                    Allotted = lt.DefaultAllotted,
                    Used = 0
                });
            }

            await _context.SaveChangesAsync();

            // Fetch fully populated employee with department details
            var savedEmployee = await _context.Employees
                .Include(e => e.Department)
                .FirstOrDefaultAsync(e => e.Id == employee.Id);

            return savedEmployee != null ? MapToUserDto(savedEmployee) : null;
        }

        public async Task<bool> ChangePasswordAsync(string employeeId, ChangePasswordDto changePasswordDto)
        {
            var employee = await _context.Employees.FindAsync(employeeId);
            if (employee == null) return false;

            var currentHash = HashPassword(changePasswordDto.CurrentPassword);
            if (employee.PasswordHash != currentHash) return false;

            employee.PasswordHash = HashPassword(changePasswordDto.NewPassword);
            await _context.SaveChangesAsync();
            return true;
        }

        private string HashPassword(string password)
        {
            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToHexString(bytes);
        }

        private string GenerateJwtToken(Employee employee)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey = jwtSettings.GetValue<string>("Secret") ?? "SuperSecretKeyOfAtLeastThirtyTwoCharactersLongLengthForSecurity!";
            var issuer = jwtSettings.GetValue<string>("Issuer") ?? "LmsBackend";
            var audience = jwtSettings.GetValue<string>("Audience") ?? "LmsFrontend";
            var expiryDays = jwtSettings.GetValue<int>("ExpiryDays", 7);

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, employee.Id),
                new Claim(ClaimTypes.Email, employee.Email),
                new Claim(ClaimTypes.Name, employee.Name),
                new Claim(ClaimTypes.Role, employee.Role)
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddDays(expiryDays),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private UserDto MapToUserDto(Employee employee)
        {
            return new UserDto
            {
                Id = employee.Id,
                Email = employee.Email,
                Name = employee.Name,
                Role = employee.Role,
                Designation = employee.Designation,
                DepartmentId = employee.DepartmentId,
                DepartmentName = employee.Department?.Name,
                Avatar = employee.Avatar,
                JoinDate = employee.JoinDate,
                IsActive = employee.IsActive
            };
        }
    }
}
