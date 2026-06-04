using System.ComponentModel.DataAnnotations;

namespace StudySphere.Api.DTOs.Auth;

public class RegisterRequestDto
{
    [Required, MaxLength(100)]
    public string FullName { get; init; } = string.Empty;

    [Required, EmailAddress, MaxLength(255)]
    public string Email { get; init; } = string.Empty;

    [Required, MinLength(8), MaxLength(128)]
    public string Password { get; init; } = string.Empty;
}
