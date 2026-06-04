using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace StudySphere.Api.Helpers;

public class JwtTokenGenerator(IConfiguration configuration) : IJwtTokenGenerator
{
    public TokenResult GenerateAccessToken(Guid userId, string email)
    {
        var key = configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT key missing");
        var issuer = configuration["Jwt:Issuer"];
        var audience = configuration["Jwt:Audience"];
        var accessTokenMinutes = int.TryParse(configuration["Jwt:AccessTokenExpiryMinutes"], out var parsed)
            ? parsed
            : 30;
        var expiresAtUtc = DateTime.UtcNow.AddMinutes(accessTokenMinutes);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Email, email),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer,
            audience,
            claims,
            expires: expiresAtUtc,
            signingCredentials: credentials);

        var jwt = new JwtSecurityTokenHandler().WriteToken(token);
        return new TokenResult(jwt, expiresAtUtc);
    }
}
