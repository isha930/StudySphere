using BCrypt.Net;
using StudySphere.Api.DTOs.Auth;
using StudySphere.Api.Exceptions;
using StudySphere.Api.Helpers;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Services;

public class AuthService(
    IAuthRepository authRepository,
    IJwtTokenGenerator jwtTokenGenerator,
    IRefreshTokenGenerator refreshTokenGenerator,
    IConfiguration configuration) : IAuthService
{
    public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var existing = await authRepository.GetByEmailAsync(normalizedEmail, cancellationToken);
        if (existing is not null)
        {
            throw new ConflictException("An account with this email already exists.");
        }

        var user = new AppUser
        {
            FullName = request.FullName.Trim(),
            Email = normalizedEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        var response = BuildAuthResponse(user);
        user.RefreshTokenHash = BCrypt.Net.BCrypt.HashPassword(response.RefreshToken);
        user.RefreshTokenExpiresAtUtc = response.RefreshTokenExpiresAtUtc;

        await authRepository.AddAsync(user, cancellationToken);
        await authRepository.SaveChangesAsync(cancellationToken);
        return response;
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await authRepository.GetByEmailAsync(normalizedEmail, cancellationToken);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedException("Invalid email or password.");
        }

        var response = BuildAuthResponse(user);
        user.RefreshTokenHash = BCrypt.Net.BCrypt.HashPassword(response.RefreshToken);
        user.RefreshTokenExpiresAtUtc = response.RefreshTokenExpiresAtUtc;
        user.UpdatedAtUtc = DateTime.UtcNow;
        await authRepository.SaveChangesAsync(cancellationToken);

        return response;
    }

    private AuthResponseDto BuildAuthResponse(AppUser user)
    {
        var accessToken = jwtTokenGenerator.GenerateAccessToken(user.Id, user.Email);
        var refreshTokenDays = int.TryParse(configuration["Jwt:RefreshTokenExpiryDays"], out var parsed)
            ? parsed
            : 7;
        var refreshToken = refreshTokenGenerator.Generate();
        var refreshTokenExpiry = DateTime.UtcNow.AddDays(refreshTokenDays);

        return new AuthResponseDto
        {
            AccessToken = accessToken.Token,
            AccessTokenExpiresAtUtc = accessToken.ExpiresAtUtc,
            RefreshToken = refreshToken,
            RefreshTokenExpiresAtUtc = refreshTokenExpiry,
            User = new UserProfileDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email
            }
        };
    }
}
