using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class RegisterRequestDto
{
    [Required]
    [StringLength(50, MinimumLength = 3)]
    public required string Username { get; set; }

    [Required]
    [EmailAddress]
    [MaxLength(100)]
    public required string Email { get; set; }

    [Required]
    [StringLength(100, MinimumLength = 6)]
    public required string Password { get; set; }
}

public class LoginRequestDto
{
    [Required]
    [MaxLength(100)]
    public required string UsernameOrEmail { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Password { get; set; }
}

public class RefreshTokenRequestDto
{
    [Required]
    public required string RefreshToken { get; set; }
}

public class AuthResponseDto
{
    public required string AccessToken { get; set; }
    public required string RefreshToken { get; set; }
    public DateTime ExpiresAt { get; set; }
    public required UserDto User { get; set; }
}
