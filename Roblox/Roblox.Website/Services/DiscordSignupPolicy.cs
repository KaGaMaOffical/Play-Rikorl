namespace Roblox.Website.Services;

public static class DiscordSignupPolicy
{
    public static bool CanSignup(bool requireVerification, bool hasVerifiedDiscordAccount)
    {
        return !requireVerification || hasVerifiedDiscordAccount;
    }

    public static bool ShouldShowVerificationPrompt(bool requireVerification, bool hasVerifiedDiscordAccount)
    {
        return requireVerification && !hasVerifiedDiscordAccount;
    }
}
