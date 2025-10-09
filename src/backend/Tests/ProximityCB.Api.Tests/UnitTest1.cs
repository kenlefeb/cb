using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using ProximityCB.Shared.Contracts;

namespace ProximityCB.Api.Tests;

public class HealthEndpointTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public HealthEndpointTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task HealthEndpoint_ReturnsHealthyPayload()
    {
        var response = await _client.GetAsync("/api/health");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var payload = await response.Content.ReadFromJsonAsync<HealthResponse>();

        payload.Should().NotBeNull();
        payload!.Status.Should().Be("healthy");
    }

    [Fact]
    public async Task ChannelsEndpoint_ReturnsSeededChannels()
    {
        var response = await _client.GetAsync("/api/channels");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var channels = await response.Content.ReadFromJsonAsync<ChannelSummary[]>();

        channels.Should().NotBeNullOrEmpty();
        channels.Should().Contain(c => c.ChannelNumber == 9 && c.IsEmergency);
    }

    private sealed record HealthResponse(string Status, DateTimeOffset Timestamp);
}
