using System.Web;
using Roblox.Libraries.DiscordApi;
using Roblox.Website.Startup;

namespace Roblox.Web.Infrastructure.Tests;

public class DiscordOAuthRequestBuilderTests
{
    [Fact]
    public async Task ApplicationCallback_IsEncodedForAuthorizationAndMatchesTokenExchange()
    {
        var options = new RobloxDiscordOptions();
        Assert.Equal(DiscordOAuthRequestBuilder.ApplicationCallbackPath, options.ApplicationCallback);

        var callbackUri = DiscordOAuthRequestBuilder.ResolveApplicationCallbackUri(
            "https://play-rikorl.onrender.com/",
            string.Empty);
        Assert.Equal(
            "https://play-rikorl.onrender.com/api/discordapplicationcallback",
            callbackUri);

        var authorizationUri = new Uri(DiscordOAuthRequestBuilder.BuildApplicationAuthorizationUrl(
            "1585895246686855359",
            callbackUri));
        var authorizationQuery = HttpUtility.ParseQueryString(authorizationUri.Query);
        Assert.Equal(callbackUri, authorizationQuery["redirect_uri"]);

        using var tokenContent = DiscordOAuthRequestBuilder.CreateTokenRequestContent(
            "test-client-id",
            "test-client-secret",
            callbackUri,
            "test-authorization-code",
            useRefreshToken: false);
        var tokenForm = HttpUtility.ParseQueryString(await tokenContent.ReadAsStringAsync());
        Assert.Equal(callbackUri, tokenForm["redirect_uri"]);
    }

    [Fact]
    public void ResolveApplicationCallbackUri_UsesConfiguredPathAgainstSiteOrigin()
    {
        var callbackUri = DiscordOAuthRequestBuilder.ResolveApplicationCallbackUri(
            "https://example.test/subdirectory",
            "api/customcallback");

        Assert.Equal("https://example.test/api/customcallback", callbackUri);
    }
}
