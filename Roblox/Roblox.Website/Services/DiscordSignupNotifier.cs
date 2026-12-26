using System.Net.Http.Json;
using Microsoft.Extensions.Options;
using Roblox.Website.Startup;

namespace Roblox.Website.Services;

public sealed class DiscordSignupNotifier(
    HttpClient httpClient,
    IOptions<RobloxWebsiteOptions> options,
    ILogger<DiscordSignupNotifier> logger)
{
    public async Task NotifyAsync(string discordUsername, string rikorlUsername, DateTimeOffset createdAt)
    {
        if (string.IsNullOrWhiteSpace(discordUsername) || string.IsNullOrWhiteSpace(rikorlUsername))
        {
            logger.LogWarning("Discord signup notification skipped because a verified username was unavailable.");
            return;
        }

        var configuredUrl = options.Value.Discord.SignupWebhookUrl;
        if (string.IsNullOrWhiteSpace(configuredUrl))
        {
            logger.LogWarning("Discord signup notifications are disabled because Discord:SignupWebhookUrl is not configured.");
            return;
        }

        if (!Uri.TryCreate(configuredUrl, UriKind.Absolute, out var webhookUri) || !IsDiscordWebhookUri(webhookUri))
        {
            logger.LogWarning("Discord signup notification skipped because Discord:SignupWebhookUrl is not a valid HTTPS Discord webhook URL.");
            return;
        }

        var payload = new
        {
            content = $"New Rikorl signup\nDiscord username: {SanitizeUsername(discordUsername)}\nRikorl username: {SanitizeUsername(rikorlUsername)}\nCreated (UTC): {createdAt.UtcDateTime:O}",
            allowed_mentions = new { parse = Array.Empty<string>() },
        };

        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, webhookUri)
            {
                Content = JsonContent.Create(payload),
            };
            using var response = await httpClient.SendAsync(request);
            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning("Discord signup notification returned HTTP {StatusCode}.", (int)response.StatusCode);
            }
        }
        catch (Exception exception)
        {
            logger.LogWarning("Discord signup notification failed ({ExceptionType}).", exception.GetType().Name);
        }
    }

    private static bool IsDiscordWebhookUri(Uri uri)
    {
        return uri.Scheme == Uri.UriSchemeHttps &&
               uri.IsDefaultPort &&
               string.IsNullOrEmpty(uri.UserInfo) &&
               string.IsNullOrEmpty(uri.Fragment) &&
               (uri.Host.Equals("discord.com", StringComparison.OrdinalIgnoreCase) ||
                uri.Host.Equals("discordapp.com", StringComparison.OrdinalIgnoreCase)) &&
               uri.AbsolutePath.StartsWith("/api/webhooks/", StringComparison.Ordinal);
    }

    private static string SanitizeUsername(string username)
    {
        return username.Replace("\r", " ").Replace("\n", " ").Trim();
    }
}
