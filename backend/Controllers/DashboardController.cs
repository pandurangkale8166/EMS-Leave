using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LMS.Backend.DTOs;
using LMS.Backend.Services;

namespace LMS.Backend.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/dashboard")]
    public class DashboardController : ControllerBase
    {
        private readonly DashboardService _dashboardService;

        public DashboardController(DashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("summary/{employeeId}")]
        [ProducesResponseType(typeof(DashboardSummaryDto), 200)]
        [ProducesResponseType(401)]
        public async Task<IActionResult> GetSummary(string employeeId)
        {
            var summary = await _dashboardService.GetDashboardSummaryAsync(employeeId);
            return Ok(summary);
        }
    }
}
