using Microsoft.EntityFrameworkCore;
using LMS.Backend.Models;

namespace LMS.Backend.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<Role> Roles { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Employee> Employees { get; set; }
        public DbSet<LeaveType> LeaveTypes { get; set; }
        public DbSet<LeaveBalance> LeaveBalances { get; set; }
        public DbSet<LeaveRequest> LeaveRequests { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure Role entity
            modelBuilder.Entity<Role>(entity =>
            {
                entity.HasKey(r => r.Id);
                entity.Property(r => r.Name).IsRequired().HasMaxLength(50);
            });

            // Configure Department entity
            modelBuilder.Entity<Department>(entity =>
            {
                entity.HasKey(d => d.Id);
                entity.Property(d => d.Name).IsRequired().HasMaxLength(100);
            });

            // Configure LeaveType entity
            modelBuilder.Entity<LeaveType>(entity =>
            {
                entity.HasKey(lt => lt.Id);
                entity.Property(lt => lt.Name).IsRequired().HasMaxLength(100);
            });

            // Configure Employee entity
            modelBuilder.Entity<Employee>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(256);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.PasswordHash).IsRequired().HasMaxLength(500);
                entity.Property(e => e.Role).IsRequired().HasMaxLength(20);
                
                entity.HasOne(e => e.Department)
                    .WithMany()
                    .HasForeignKey(e => e.DepartmentId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // Configure LeaveBalance entity (Composite Key)
            modelBuilder.Entity<LeaveBalance>(entity =>
            {
                entity.HasKey(lb => new { lb.EmployeeId, lb.LeaveType });

                // Map computed remaining balance for PostgreSQL
                entity.Property(lb => lb.Remaining)
                    .HasComputedColumnSql("\"Allotted\" - \"Used\"", stored: true);

                entity.HasOne(lb => lb.Employee)
                    .WithMany()
                    .HasForeignKey(lb => lb.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure LeaveRequest entity
            modelBuilder.Entity<LeaveRequest>(entity =>
            {
                entity.HasKey(lr => lr.Id);
                entity.Property(lr => lr.LeaveType).IsRequired().HasMaxLength(100);
                entity.Property(lr => lr.Reason).IsRequired().HasMaxLength(1000);
                entity.Property(lr => lr.Status).IsRequired().HasMaxLength(20);

                entity.HasOne(lr => lr.Employee)
                    .WithMany()
                    .HasForeignKey(lr => lr.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Seed Roles
            modelBuilder.Entity<Role>().HasData(
                new Role { Id = "R01", Name = "admin", Description = "Administrator Role" },
                new Role { Id = "R02", Name = "employee", Description = "Regular Employee Role" }
            );

            // Seed Departments
            modelBuilder.Entity<Department>().HasData(
                new Department { Id = "D01", Name = "Technology", ManagerName = "John Smith", Description = "IT and Software Development", CreatedAt = new DateTime(2022, 1, 12, 0, 0, 0, DateTimeKind.Utc) },
                new Department { Id = "D02", Name = "Human Resources", ManagerName = "Alice Johnson", Description = "HR Operations", CreatedAt = new DateTime(2022, 1, 12, 0, 0, 0, DateTimeKind.Utc) }
            );

            // Seed LeaveTypes
            modelBuilder.Entity<LeaveType>().HasData(
                new LeaveType { Id = "LT01", Name = "Casual Leave", DefaultAllotted = 6, IsActive = true },
                new LeaveType { Id = "LT02", Name = "Sick Leave", DefaultAllotted = 6, IsActive = true },
                new LeaveType { Id = "LT03", Name = "Annual Leave", DefaultAllotted = 12, IsActive = true },
                new LeaveType { Id = "LT04", Name = "Comp Off", DefaultAllotted = 6, IsActive = true }
            );

            // Seed Employees (Passwords: admin123 -> 240A8E3009D2EC0F6E8BC96461D79E780E278E6EED896C3252504F69B8904739, password123 -> EF92B778BAFE4F5B393D51207DA7AE3D17A4D4C719FDEECEC44BEEDCD33B9B40)
            modelBuilder.Entity<Employee>().HasData(
                new Employee
                {
                    Id = "ADM001",
                    Email = "admin@lms.com",
                    Name = "Administrator Admin",
                    PasswordHash = "240A8E3009D2EC0F6E8BC96461D79E780E278E6EED896C3252504F69B8904739",
                    Role = "admin",
                    Designation = "IT Director",
                    DepartmentId = "D01",
                    Avatar = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
                    JoinDate = new DateTime(2022, 1, 12, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true,
                    CreatedAt = new DateTime(2022, 1, 12, 0, 0, 0, DateTimeKind.Utc)
                },
                new Employee
                {
                    Id = "EMP001",
                    Email = "employee@lms.com",
                    Name = "John Doe",
                    PasswordHash = "EF92B778BAFE4F5B393D51207DA7AE3D17A4D4C719FDEECEC44BEEDCD33B9B40",
                    Role = "employee",
                    Designation = "Senior Frontend Developer",
                    DepartmentId = "D01",
                    Avatar = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
                    JoinDate = new DateTime(2022, 1, 12, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true,
                    CreatedAt = new DateTime(2022, 1, 12, 0, 0, 0, DateTimeKind.Utc)
                }
            );

            // Seed LeaveBalances for seeded employees
            modelBuilder.Entity<LeaveBalance>().HasData(
                new LeaveBalance { EmployeeId = "ADM001", LeaveType = "Casual Leave", Allotted = 6, Used = 0 },
                new LeaveBalance { EmployeeId = "ADM001", LeaveType = "Sick Leave", Allotted = 6, Used = 0 },
                new LeaveBalance { EmployeeId = "ADM001", LeaveType = "Annual Leave", Allotted = 12, Used = 0 },
                new LeaveBalance { EmployeeId = "ADM001", LeaveType = "Comp Off", Allotted = 6, Used = 0 },
                new LeaveBalance { EmployeeId = "EMP001", LeaveType = "Casual Leave", Allotted = 6, Used = 0 },
                new LeaveBalance { EmployeeId = "EMP001", LeaveType = "Sick Leave", Allotted = 6, Used = 0 },
                new LeaveBalance { EmployeeId = "EMP001", LeaveType = "Annual Leave", Allotted = 12, Used = 2 },
                new LeaveBalance { EmployeeId = "EMP001", LeaveType = "Comp Off", Allotted = 6, Used = 0 }
            );
        }
    }
}
