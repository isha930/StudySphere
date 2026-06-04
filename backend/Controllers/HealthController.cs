using Microsoft.AspNetCore.Mvc;

namespace StudySphere.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new { status = "ok", service = "StudySphere.Api" });
}
