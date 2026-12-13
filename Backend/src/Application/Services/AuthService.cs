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
    private const string StarterProblemTitle1 = "Đảo ngược mảng";
    private const string StarterProblemTitle2 = "Kiểm tra chuỗi Palindrome";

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

        await CreateStarterChecklistsAsync(user.Id, now);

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

    private async Task CreateStarterChecklistsAsync(int userId, DateTime now)
    {
        var starterChecklists = new List<Checklist>();
        var linkedProblemIds = new HashSet<int>();

        var problem1 = (await unitOfWork.Problems.GetProblemsByNameAsync(StarterProblemTitle1))
            .FirstOrDefault(p => p.Title == StarterProblemTitle1);
        if (problem1 is not null && linkedProblemIds.Add(problem1.Id))
        {
            starterChecklists.Add(new Checklist
            {
                UserId = userId,
                ProblemId = problem1.Id,
                Description = null,
                Status = ChecklistStatus.NotCompleted,
                LastUpdated = now
            });
        }

        var problem2 = (await unitOfWork.Problems.GetProblemsByNameAsync(StarterProblemTitle2))
            .FirstOrDefault(p => p.Title == StarterProblemTitle2);
        if (problem2 is not null && linkedProblemIds.Add(problem2.Id))
        {
            starterChecklists.Add(new Checklist
            {
                UserId = userId,
                ProblemId = problem2.Id,
                Description = null,
                Status = ChecklistStatus.Completed,
                LastUpdated = now.AddDays(-1)
            });
        }

        starterChecklists.Add(new Checklist
        {
            UserId = userId,
            ProblemId = null,
            Description = "Đọc lại lý thuyết về Quy hoạch động",
            Status = ChecklistStatus.NotCompleted,
            LastUpdated = now
        });

        starterChecklists.Add(new Checklist
        {
            UserId = userId,
            ProblemId = null,
            Description = "Làm 5 bài tập về Sắp xếp trên LeetCode",
            Status = ChecklistStatus.Completed,
            LastUpdated = now.AddHours(-5)
        });

        foreach (var checklist in starterChecklists)
        {
            await unitOfWork.Checklists.AddAsync(checklist);
        }

        await unitOfWork.SaveChangesAsync();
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
