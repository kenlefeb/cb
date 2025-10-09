using Microsoft.Extensions.DependencyInjection;

namespace ProximityCB.Application;

public static class DependencyInjection
{
	public static IServiceCollection AddApplicationServices(this IServiceCollection services)
	{
		// TODO: Register application layer services, mediators, validators, etc.
		return services;
	}
}
