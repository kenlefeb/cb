using Microsoft.AspNetCore.Mvc;

namespace ProximityCB.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    /// <summary>
    /// Basic readiness probe for deployment and smoke tests.
    /// </summary>
    [HttpGet]
    public ActionResult<object> Get() => Ok(new { status = "healthy", timestamp = DateTimeOffset.UtcNow });
}
