using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LMS.Backend.DTOs;
using LMS.Backend.Services;

namespace LMS.Backend.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/leavetype")]
    public class LeaveTypeController : ControllerBase
    {
        private readonly LeaveTypeService _leaveTypeService;

        public LeaveTypeController(LeaveTypeService leaveTypeService)
        {
            _leaveTypeService = leaveTypeService;
        }

        [HttpGet]
        [ProducesResponseType(typeof(List<LeaveTypeDto>), 200)]
        public async Task<IActionResult> GetAll()
        {
            var types = await _leaveTypeService.GetAllAsync();
            return Ok(types);
        }

        [HttpGet("{id}")]
        [ProducesResponseType(typeof(LeaveTypeDto), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> GetById(string id)
        {
            var type = await _leaveTypeService.GetByIdAsync(id);
            if (type == null) return NotFound(new { message = "Leave type not found." });
            return Ok(type);
        }

        [Authorize(Roles = "admin")]
        [HttpPost]
        [ProducesResponseType(typeof(LeaveTypeDto), 201)]
        public async Task<IActionResult> Create([FromBody] LeaveTypeDto dto)
        {
            var type = await _leaveTypeService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = type.Id }, type);
        }

        [Authorize(Roles = "admin")]
        [HttpPut("{id}")]
        [ProducesResponseType(typeof(LeaveTypeDto), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> Update(string id, [FromBody] LeaveTypeDto dto)
        {
            var type = await _leaveTypeService.UpdateAsync(id, dto);
            if (type == null) return NotFound(new { message = "Leave type not found." });
            return Ok(type);
        }

        [Authorize(Roles = "admin")]
        [HttpDelete("{id}")]
        [ProducesResponseType(200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> Delete(string id)
        {
            var success = await _leaveTypeService.DeleteAsync(id);
            if (!success) return NotFound(new { message = "Leave type not found." });
            return Ok(new { message = "Leave type deleted successfully." });
        }
    }
}
