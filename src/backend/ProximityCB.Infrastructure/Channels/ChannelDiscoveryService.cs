using Microsoft.Extensions.Logging;
using ProximityCB.Application.Channels;
using ProximityCB.Shared.Contracts;

namespace ProximityCB.Infrastructure.Channels;

internal sealed class ChannelDiscoveryService(ILogger<ChannelDiscoveryService> logger) : IChannelDiscoveryService
{
    private static readonly ChannelSummary[] SeedChannels =
    [
        new(9, "Emergency", ChannelCategory.Emergency, 0, true, 0.05),
        new(19, "Highway", ChannelCategory.Highway, 1200, false, 0.35),
        new(1, "Metro Convoy", ChannelCategory.Local, 450, false, 0.6)
    ];

    public Task<IReadOnlyCollection<ChannelSummary>> GetNearbyChannelsAsync(CancellationToken cancellationToken = default)
    {
        logger.LogInformation("Returning {Count} seeded channels", SeedChannels.Length);
        return Task.FromResult<IReadOnlyCollection<ChannelSummary>>(SeedChannels);
    }
}
