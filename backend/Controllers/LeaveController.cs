using System;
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
    [Route("api/leave")]
    public class LeaveController : ControllerBase
    {
        private readonly LeaveService _leaveService;

        public LeaveController(LeaveService leaveService)
        {
            _leaveService = leaveService;
        }

        [HttpPost("apply")]
        [ProducesResponseType(typeof(LeaveRequestDto), 201)]
        [ProducesResponseType(typeof(object), 400)]
        public async Task<IActionResult> Apply([FromBody] LeaveRequestApplyDto applyDto)
        {
            try
            {
                var result = await _leaveService.ApplyLeaveAsync(applyDto);
                if (result == null)
                {
                    return BadRequest(new { message = "Invalid employee ID." });
                }
                return Created(string.Empty, result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("history/{employeeId}")]
        [ProducesResponseType(typeof(List<LeaveRequestDto>), 200)]
        public async Task<IActionResult> GetHistory(string employeeId)
        {
            var history = await _leaveService.GetLeaveHistoryAsync(employeeId);
            return Ok(history);
        }

        [Authorize(Roles = "admin")]
        [HttpGet("pending")]
        [ProducesResponseType(typeof(List<LeaveRequestDto>), 200)]
        public async Task<IActionResult> GetPending()
        {
            var pending = await _leaveService.GetPendingRequestsAsync();
            return Ok(pending);
        }

        [Authorize(Roles = "admin")]
        [HttpPut("approve/{id}")]
        [ProducesResponseType(typeof(LeaveRequestDto), 200)]
        [ProducesResponseType(typeof(object), 400)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> Approve(string id)
        {
            var result = await _leaveService.ApproveLeaveAsync(id);
            if (result == null)
            {
                return NotFound(new { message = "Pending leave request not found." });
            }
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPut("reject/{id}")]
        [ProducesResponseType(typeof(LeaveRequestDto), 200)]
        [ProducesResponseType(typeof(object), 400)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> Reject(string id, [FromBody] LeaveRequestActionDto actionDto)
        {
            var comment = actionDto.AdminComment ?? "Rejected by admin.";
            var result = await _leaveService.RejectLeaveAsync(id, comment);
            if (result == null)
            {
                return NotFound(new { message = "Pending leave request not found." });
            }
            return Ok(result);
        }
    }
}
