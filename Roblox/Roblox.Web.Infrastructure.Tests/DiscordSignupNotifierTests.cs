using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Roblox.Website.Services;
using Roblox.Website.Startup;

namespace Roblox.Web.Infrastructure.Tests;

public class DiscordSignupNotifierTests
{
    [Fact]
    public async Task NotifyAsync_PostsOnlySignupNamesAndUtcCreationTimeWithoutMentions()
    {
        var handler = new RecordingHandler();
        using var client = new HttpClient(handler);
        var notifier = CreateNotifier(client, "https://discord.com/api/webhooks/123/placeholder");
        var createdAt = new DateTimeOffset(2026, 12, 26, 12, 34, 56, TimeSpan.Zero);

        await notifier.NotifyAsync("discord-user", "rikorl-user", createdAt);

        Assert.Equal(1, handler.RequestCount);
        Assert.Equal(HttpMethod.Post, handler.Method);
        Assert.Equal("https://discord.com/api/webhooks/123/placeholder", handler.RequestUri?.ToString());

        using var payload = JsonDocument.Parse(handler.RequestContent!);
        var properties = payload.RootElement.EnumerateObject().Select(property => property.Name).ToArray();
        Assert.Equal(new[] { "content", "allowed_mentions" }, properties);
        Assert.Equal(
            $"New Rikorl signup\nDiscord username: discord-user\nRikorl username: rikorl-user\nCreated (UTC): {createdAt:O}",
            payload.RootElement.GetProperty("content").GetString());
        Assert.Empty(payload.RootElement.GetProperty("allowed_mentions").GetProperty("parse").EnumerateArray());
    }

    [Fact]
    public async Task NotifyAsync_DoesNotSendToNonDiscordWebhookUrl()
    {
        var handler = new RecordingHandler();
        using var client = new HttpClient(handler);
        var notifier = CreateNotifier(client, "https://example.com/api/webhooks/123/placeholder");

        await notifier.NotifyAsync("discord-user", "rikorl-user", DateTimeOffset.UtcNow);

        Assert.Equal(0, handler.RequestCount);
    }

    [Fact]
    public async Task NotifyAsync_DoesNotFailSignupWhenWebhookRequestFails()
    {
        using var client = new HttpClient(new FailingHandler());
        var notifier = CreateNotifier(client, "https://discord.com/api/webhooks/123/placeholder");

        await notifier.NotifyAsync("discord-user", "rikorl-user", DateTimeOffset.UtcNow);
    }

    private static DiscordSignupNotifier CreateNotifier(HttpClient client, string webhookUrl)
    {
        var options = Options.Create(new RobloxWebsiteOptions
        {
            Discord = new RobloxDiscordOptions { SignupWebhookUrl = webhookUrl },
        });
        return new DiscordSignupNotifier(client, options, NullLogger<DiscordSignupNotifier>.Instance);
    }

    private sealed class RecordingHandler : HttpMessageHandler
    {
        public int RequestCount { get; private set; }
        public HttpMethod? Method { get; private set; }
        public Uri? RequestUri { get; private set; }
        public string? RequestContent { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            RequestCount++;
            Method = request.Method;
            RequestUri = request.RequestUri;
            RequestContent = await request.Content!.ReadAsStringAsync(cancellationToken);
            return new HttpResponseMessage(HttpStatusCode.NoContent);
        }
    }

    private sealed class FailingHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            throw new HttpRequestException("test failure");
        }
    }
}
