using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LMS.Backend.DTOs;
using LMS.Backend.Services;

namespace LMS.Backend.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/employee")]
    public class EmployeeController : ControllerBase
    {
        private readonly EmployeeService _employeeService;

        public EmployeeController(EmployeeService employeeService)
        {
            _employeeService = employeeService;
        }

        [HttpGet("{id}")]
        [ProducesResponseType(typeof(EmployeeDto), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> GetById(string id)
        {
            var emp = await _employeeService.GetByIdAsync(id);
            if (emp == null) return NotFound(new { message = "Employee not found." });
            return Ok(emp);
        }

        [HttpPut("{id}")]
        [ProducesResponseType(typeof(EmployeeDto), 200)]
        [ProducesResponseType(400)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> Update(string id, [FromBody] EmployeeUpdateDto updateDto)
        {
            var emp = await _employeeService.UpdateAsync(id, updateDto);
            if (emp == null) return NotFound(new { message = "Employee not found." });
            return Ok(emp);
        }
    }
}
