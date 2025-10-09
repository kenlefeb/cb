using System.Collections.ObjectModel;
using ProximityCB.Shared.Contracts;

namespace ProximityCBApp.Features.ProximityCB.Discovery;

public class DiscoveryViewModel
{
    public ObservableCollection<ChannelSummary> Channels { get; } = new([
        new ChannelSummary(9, "Emergency", ChannelCategory.Emergency, 0, true, 0.05),
        new ChannelSummary(19, "Highway", ChannelCategory.Highway, 1200, false, 0.35),
        new ChannelSummary(1, "Metro Convoy", ChannelCategory.Local, 450, false, 0.6)
    ]);
}
