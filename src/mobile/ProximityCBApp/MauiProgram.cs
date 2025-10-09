using ProximityCBApp.Features.ProximityCB.Discovery;
using ProximityCBApp.Features.ProximityCB.PushToTalk;
using ProximityCBApp.Features.ProximityCB.Safety;

namespace ProximityCBApp;

public static class MauiProgram
{
	public static MauiApp CreateMauiApp()
	{
		var builder = MauiApp.CreateBuilder();
		builder
			.UseMauiApp<App>()
			.ConfigureFonts(fonts =>
			{
				fonts.AddFont("OpenSans-Regular.ttf", "OpenSansRegular");
				fonts.AddFont("OpenSans-Semibold.ttf", "OpenSansSemibold");
			})
			.Services
				.AddSingleton<DiscoveryPage>()
				.AddSingleton<DiscoveryViewModel>()
				.AddSingleton<PushToTalkPage>()
				.AddSingleton<SafetyPage>();

		return builder.Build();
	}
}
