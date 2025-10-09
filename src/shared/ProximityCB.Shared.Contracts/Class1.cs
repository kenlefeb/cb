using System.ComponentModel.DataAnnotations;

namespace ProximityCB.Shared.Contracts;

/// <summary>
/// Represents a CB-style audio channel exposed to the mobile app and backend services.
/// </summary>
public sealed record ChannelSummary(
	[property: Range(1, 40)] int ChannelNumber,
	string Name,
	ChannelCategory Category,
	double DistanceMeters,
	bool IsEmergency,
	double OccupancyScore);

public enum ChannelCategory
{
	Highway,
	Emergency,
	Local,
	Interest,
	Private
}
