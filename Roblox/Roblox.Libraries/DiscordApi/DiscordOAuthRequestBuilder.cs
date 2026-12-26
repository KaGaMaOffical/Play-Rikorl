namespace Roblox.Libraries.DiscordApi;

public static class DiscordOAuthRequestBuilder
{
    public const string ApplicationCallbackPath = "/api/discordapplicationcallback";

    private const string OAuthScope = "identify guilds.join";

    public static string ResolveApplicationCallbackUri(string baseUrl, string? callbackPath)
    {
        if (!Uri.TryCreate(baseUrl, UriKind.Absolute, out var baseUri))
        {
            throw new ArgumentException("The base URL must be an absolute URI.", nameof(baseUrl));
        }

        var configuredCallback = string.IsNullOrWhiteSpace(callbackPath)
            ? ApplicationCallbackPath
            : callbackPath.Trim();

        if (Uri.TryCreate(configuredCallback, UriKind.Absolute, out var callbackUri) &&
            (callbackUri.Scheme == Uri.UriSchemeHttp || callbackUri.Scheme == Uri.UriSchemeHttps))
        {
            return callbackUri.AbsoluteUri;
        }

        var rootedCallback = configuredCallback.StartsWith("/", StringComparison.Ordinal)
            ? configuredCallback
            : "/" + configuredCallback;
        return new Uri(baseUri, rootedCallback).AbsoluteUri;
    }

    public static string BuildApplicationAuthorizationUrl(string clientId, string redirectUri)
    {
        return $"https://discord.com/oauth2/authorize?client_id={Uri.EscapeDataString(clientId)}" +
               $"&response_type=code&redirect_uri={Uri.EscapeDataString(redirectUri)}" +
               $"&scope={Uri.EscapeDataString(OAuthScope)}";
    }

    public static FormUrlEncodedContent CreateTokenRequestContent(
        string clientId,
        string clientSecret,
        string redirectUri,
        string codeOrRefreshToken,
        bool useRefreshToken)
    {
        var form = new Dictionary<string, string>
        {
            ["client_id"] = clientId,
            ["client_secret"] = clientSecret,
            ["grant_type"] = useRefreshToken ? "refresh_token" : "authorization_code",
            ["redirect_uri"] = redirectUri,
            ["scope"] = OAuthScope,
            [useRefreshToken ? "refresh_token" : "code"] = codeOrRefreshToken,
        };

        return new FormUrlEncodedContent(form);
    }
}
