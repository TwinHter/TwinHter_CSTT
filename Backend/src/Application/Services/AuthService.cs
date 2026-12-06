using Application.Constants;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Core.Enums;
using Core.Models;

namespace Application.Services;

public class AuthService(
    IUnitOfWork unitOfWork,
    IPasswordHasher passwordHasher,
    IJwtTokenService jwtTokenService,
    IMapper mapper)
{
    public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto dto)
    {
        var username = dto.Username.Trim();
        var email = dto.Email.Trim().ToLowerInvariant();

        if (await unitOfWork.Users.GetByUsernameAsync(username) is not null)
        {
            throw new ConflictException(ErrorCodes.AuthUsernameExists);
        }

        if (await unitOfWork.Users.GetByEmailAsync(email) is not null)
        {
            throw new ConflictException(ErrorCodes.AuthEmailExists);
        }

        var now = DateTime.UtcNow;
        var refreshToken = jwtTokenService.GenerateRefreshToken();

        var user = new User
        {
            Username = username,
            Email = email,
            PasswordHash = passwordHasher.Hash(dto.Password),
            Role = UserRole.User,
            CreatedAt = now,
            UpdatedAt = now,
            RefreshTokenHash = jwtTokenService.HashToken(refreshToken),
            RefreshTokenExpiry = now.AddDays(jwtTokenService.RefreshTokenExpirationDays)
        };

        await unitOfWork.Users.AddAsync(user);
        await unitOfWork.SaveChangesAsync();

        var (accessToken, expiresAt) = jwtTokenService.GenerateAccessToken(user);

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = expiresAt,
            User = mapper.Map<UserDto>(user)
        };
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto)
    {
        var identifier = dto.UsernameOrEmail.Trim();
        var user = await unitOfWork.Users.GetByUsernameOrEmailAsync(identifier)
            ?? await unitOfWork.Users.GetByEmailAsync(identifier.ToLowerInvariant());

        if (user is null || !passwordHasher.Verify(dto.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException(ErrorCodes.AuthInvalidCredentials);
        }

        return await IssueTokensForUserAsync(user);
    }

    public async Task<AuthResponseDto> RefreshAsync(RefreshTokenRequestDto dto)
    {
        var tokenHash = jwtTokenService.HashToken(dto.RefreshToken);
        var user = await unitOfWork.Users.GetByRefreshTokenHashAsync(tokenHash);

        if (user is null || !user.RefreshTokenExpiry.HasValue || user.RefreshTokenExpiry.Value <= DateTime.UtcNow)
        {
            throw new UnauthorizedAccessException(ErrorCodes.AuthInvalidRefreshToken);
        }

        return await IssueTokensForUserAsync(user);
    }

    public async Task LogoutAsync(int userId)
    {
        var user = await unitOfWork.Users.GetByIdAsync(userId);
        if (user is null)
        {
            return;
        }

        user.RefreshTokenHash = null;
        user.RefreshTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;

        await unitOfWork.Users.UpdateAsync(user);
        await unitOfWork.SaveChangesAsync();
    }

    public async Task<UserDto?> GetMeAsync(int userId)
    {
        var user = await unitOfWork.Users.GetByIdAsync(userId);
        return user is null ? null : mapper.Map<UserDto>(user);
    }

    private async Task<AuthResponseDto> IssueTokensForUserAsync(User user)
    {
        var now = DateTime.UtcNow;
        var refreshToken = jwtTokenService.GenerateRefreshToken();

        user.RefreshTokenHash = jwtTokenService.HashToken(refreshToken);
        user.RefreshTokenExpiry = now.AddDays(jwtTokenService.RefreshTokenExpirationDays);
        user.UpdatedAt = now;

        await unitOfWork.Users.UpdateAsync(user);
        await unitOfWork.SaveChangesAsync();

        var (accessToken, expiresAt) = jwtTokenService.GenerateAccessToken(user);

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = expiresAt,
            User = mapper.Map<UserDto>(user)
        };
    }
}
