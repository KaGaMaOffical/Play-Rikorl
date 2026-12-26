using Roblox.Website.Services;
using Roblox.Website.Startup;

namespace Roblox.Web.Infrastructure.Tests;

public class DiscordSignupPolicyTests
{
    [Fact]
    public void SignupRequiresDiscordVerificationByDefault()
    {
        var discordOptions = new RobloxDiscordOptions();

        Assert.True(discordOptions.RequireSignupVerification);
        Assert.False(DiscordSignupPolicy.CanSignup(
            discordOptions.RequireSignupVerification,
            hasVerifiedDiscordAccount: false));
        Assert.True(DiscordSignupPolicy.ShouldShowVerificationPrompt(
            discordOptions.RequireSignupVerification,
            hasVerifiedDiscordAccount: false));
        Assert.True(DiscordSignupPolicy.CanSignup(
            discordOptions.RequireSignupVerification,
            hasVerifiedDiscordAccount: true));
        Assert.False(DiscordSignupPolicy.ShouldShowVerificationPrompt(
            discordOptions.RequireSignupVerification,
            hasVerifiedDiscordAccount: true));
    }

    [Fact]
    public void SignupCanProceedWithoutDiscordVerificationWhenDisabled()
    {
        var discordOptions = new RobloxDiscordOptions { RequireSignupVerification = false };

        Assert.True(DiscordSignupPolicy.CanSignup(
            discordOptions.RequireSignupVerification,
            hasVerifiedDiscordAccount: false));
        Assert.False(DiscordSignupPolicy.ShouldShowVerificationPrompt(
            discordOptions.RequireSignupVerification,
            hasVerifiedDiscordAccount: false));
    }
}
