namespace StudySphere.Api.Helpers;

public interface IJwtTokenGenerator
{
    TokenResult GenerateAccessToken(Guid userId, string email);
}

public sealed record TokenResult(string Token, DateTime ExpiresAtUtc);
