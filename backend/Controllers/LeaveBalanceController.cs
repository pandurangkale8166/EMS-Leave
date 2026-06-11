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
    [Route("api/leavebalance")]
    public class LeaveBalanceController : ControllerBase
    {
        private readonly LeaveService _leaveService;

        public LeaveBalanceController(LeaveService leaveService)
        {
            _leaveService = leaveService;
        }

        [HttpGet("{employeeId}")]
        [ProducesResponseType(typeof(List<LeaveBalanceDto>), 200)]
        public async Task<IActionResult> GetBalances(string employeeId)
        {
            var balances = await _leaveService.GetBalancesAsync(employeeId);
            return Ok(balances);
        }
    }
}
