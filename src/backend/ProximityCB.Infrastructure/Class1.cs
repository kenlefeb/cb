using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ProximityCB.Application.Channels;
using ProximityCB.Infrastructure.Channels;

namespace ProximityCB.Infrastructure;

public static class DependencyInjection
{
	public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
	{
		// TODO: Register infrastructure services (ACS clients, storage, telemetry pipelines, etc.).
	services.AddSingleton<IChannelDiscoveryService, ChannelDiscoveryService>();
		return services;
	}
}
