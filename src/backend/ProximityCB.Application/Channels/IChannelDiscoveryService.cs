using ProximityCB.Shared.Contracts;

namespace ProximityCB.Application.Channels;

public interface IChannelDiscoveryService
{
    Task<IReadOnlyCollection<ChannelSummary>> GetNearbyChannelsAsync(CancellationToken cancellationToken = default);
}
