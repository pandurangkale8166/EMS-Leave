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
    [Route("api/reports")]
    public class ReportsController : ControllerBase
    {
        private readonly ReportService _reportService;

        public ReportsController(ReportService reportService)
        {
            _reportService = reportService;
        }

        [HttpGet("leavetrend/{employeeId}")]
        [ProducesResponseType(typeof(List<LeaveTrendDto>), 200)]
        public async Task<IActionResult> GetLeaveTrend(string employeeId)
        {
            var trend = await _reportService.GetLeaveTrendAsync(employeeId);
            return Ok(trend);
        }
    }
}
