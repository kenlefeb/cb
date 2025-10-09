using Microsoft.AspNetCore.Mvc;
using ProximityCB.Application.Channels;
using ProximityCB.Shared.Contracts;

namespace ProximityCB.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChannelsController(IChannelDiscoveryService discoveryService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyCollection<ChannelSummary>>> GetAsync(CancellationToken cancellationToken)
    {
        var channels = await discoveryService.GetNearbyChannelsAsync(cancellationToken);
        return Ok(channels);
    }
}
