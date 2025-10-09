using System.Diagnostics;

namespace ProximityCB.Shared.Telemetry;

public static class TelemetryConstants
{
	public const string ServiceNameApi = "ProximityCB.Api";
	public const string ServiceNameMobile = "ProximityCB.Mobile";
	public const string InstrumentationVersion = "0.1.0";

	public static ActivitySource CreateActivitySource(string serviceName) => new(serviceName, InstrumentationVersion);
}
