using Application.Constants;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using Application.Mappings;
using Application.Services;
using AutoMapper;
using Core.Enums;
using Core.Models;
using Moq;
using Xunit;

namespace UnitTests;

public class AuthServiceTests
{
    private readonly Mock<IUnitOfWork> _uowMock = new();
    private readonly Mock<IUserRepository> _userRepoMock = new();
    private readonly Mock<IProblemRepository> _problemRepoMock = new();
    private readonly Mock<IChecklistRepository> _checklistRepoMock = new();
    private readonly Mock<IPasswordHasher> _hasherMock = new();
    private readonly Mock<IJwtTokenService> _jwtMock = new();
    private readonly IMapper _mapper;
    private readonly AuthService _service;

    public AuthServiceTests()
    {
        _uowMock.SetupGet(u => u.Users).Returns(_userRepoMock.Object);
        _uowMock.SetupGet(u => u.Problems).Returns(_problemRepoMock.Object);
        _uowMock.SetupGet(u => u.Checklists).Returns(_checklistRepoMock.Object);
        _uowMock.Setup(u => u.SaveChangesAsync()).ReturnsAsync(1);
        _problemRepoMock.Setup(r => r.GetProblemsByNameAsync(It.IsAny<string>()))
            .ReturnsAsync(Array.Empty<Problem>());
        _checklistRepoMock.Setup(r => r.AddAsync(It.IsAny<Checklist>()))
            .Returns(Task.CompletedTask);
        _jwtMock.SetupGet(j => j.RefreshTokenExpirationDays).Returns(7);

        var config = new MapperConfiguration(cfg => cfg.AddProfile<MappingProfiles>());
        _mapper = config.CreateMapper();

        _service = new AuthService(_uowMock.Object, _hasherMock.Object, _jwtMock.Object, _mapper);
    }

    [Fact]
    public async Task RegisterAsync_Success_CreatesUserAndReturnsTokens()
    {
        var dto = new RegisterRequestDto
        {
            Username = "alice",
            Email = "Alice@Example.com",
            Password = "Password123!"
        };

        _userRepoMock.Setup(r => r.GetByUsernameAsync("alice")).ReturnsAsync((User?)null);
        _userRepoMock.Setup(r => r.GetByEmailAsync("alice@example.com")).ReturnsAsync((User?)null);
        _hasherMock.Setup(h => h.Hash("Password123!")).Returns("hashed-pw");
        _jwtMock.Setup(j => j.GenerateRefreshToken()).Returns("raw-refresh-token");
        _jwtMock.Setup(j => j.HashToken("raw-refresh-token")).Returns("hashed-refresh");

        var expectedExpiry = DateTime.UtcNow.AddMinutes(60);
        _jwtMock.Setup(j => j.GenerateAccessToken(It.IsAny<User>()))
            .Returns(("access-jwt", expectedExpiry));

        _problemRepoMock.Setup(r => r.GetProblemsByNameAsync("Đảo ngược mảng"))
            .ReturnsAsync(new[] { new Problem { Id = 1, Title = "Đảo ngược mảng" } });
        _problemRepoMock.Setup(r => r.GetProblemsByNameAsync("Kiểm tra chuỗi Palindrome"))
            .ReturnsAsync(new[] { new Problem { Id = 5, Title = "Kiểm tra chuỗi Palindrome" } });

        var addedChecklists = new List<Checklist>();
        _checklistRepoMock.Setup(r => r.AddAsync(It.IsAny<Checklist>()))
            .Callback<Checklist>(c => addedChecklists.Add(c))
            .Returns(Task.CompletedTask);

        User? addedUser = null;
        _userRepoMock.Setup(r => r.AddAsync(It.IsAny<User>()))
            .Callback<User>(u =>
            {
                u.Id = 42;
                addedUser = u;
            })
            .Returns(Task.CompletedTask);

        var result = await _service.RegisterAsync(dto);

        Assert.Equal("access-jwt", result.AccessToken);
        Assert.Equal("raw-refresh-token", result.RefreshToken);
        Assert.Equal(expectedExpiry, result.ExpiresAt);
        Assert.Equal(42, result.User.Id);
        Assert.Equal("alice", result.User.Username);
        Assert.Equal("alice@example.com", result.User.Email);
        Assert.Equal(UserRole.User, result.User.Role);
        Assert.NotNull(addedUser);
        Assert.Equal("hashed-pw", addedUser!.PasswordHash);
        Assert.Equal("hashed-refresh", addedUser.RefreshTokenHash);
        Assert.True(addedUser.RefreshTokenExpiry > DateTime.UtcNow.AddDays(6));

        Assert.Equal(4, addedChecklists.Count);
        Assert.All(addedChecklists, c => Assert.Equal(42, c.UserId));
        Assert.Contains(addedChecklists, c => c.ProblemId == 1 && c.Description == null && c.Status == ChecklistStatus.NotCompleted);
        Assert.Contains(addedChecklists, c => c.ProblemId == 5 && c.Description == null && c.Status == ChecklistStatus.Completed);
        Assert.Contains(addedChecklists, c => c.ProblemId == null && c.Description == "Đọc lại lý thuyết về Quy hoạch động" && c.Status == ChecklistStatus.NotCompleted);
        Assert.Contains(addedChecklists, c => c.ProblemId == null && c.Description == "Làm 5 bài tập về Sắp xếp trên LeetCode" && c.Status == ChecklistStatus.Completed);
    }

    [Fact]
    public async Task RegisterAsync_MissingStarterProblems_StillSeedsDescriptionOnlyStarterChecklists()
    {
        var dto = new RegisterRequestDto
        {
            Username = "newbie",
            Email = "newbie@example.com",
            Password = "Password123!"
        };

        _userRepoMock.Setup(r => r.GetByUsernameAsync("newbie")).ReturnsAsync((User?)null);
        _userRepoMock.Setup(r => r.GetByEmailAsync("newbie@example.com")).ReturnsAsync((User?)null);
        _hasherMock.Setup(h => h.Hash("Password123!")).Returns("hashed-pw");
        _jwtMock.Setup(j => j.GenerateRefreshToken()).Returns("raw-refresh");
        _jwtMock.Setup(j => j.HashToken("raw-refresh")).Returns("hashed-refresh");
        _jwtMock.Setup(j => j.GenerateAccessToken(It.IsAny<User>()))
            .Returns(("access-jwt", DateTime.UtcNow.AddMinutes(60)));
        _userRepoMock.Setup(r => r.AddAsync(It.IsAny<User>()))
            .Callback<User>(u => u.Id = 99)
            .Returns(Task.CompletedTask);

        var addedChecklists = new List<Checklist>();
        _checklistRepoMock.Setup(r => r.AddAsync(It.IsAny<Checklist>()))
            .Callback<Checklist>(c => addedChecklists.Add(c))
            .Returns(Task.CompletedTask);

        var result = await _service.RegisterAsync(dto);

        Assert.Equal(99, result.User.Id);
        Assert.Equal(2, addedChecklists.Count);
        Assert.All(addedChecklists, c =>
        {
            Assert.Equal(99, c.UserId);
            Assert.Null(c.ProblemId);
        });
    }

    [Fact]
    public async Task RegisterAsync_DuplicateUsername_ThrowsConflictException()
    {
        var dto = new RegisterRequestDto
        {
            Username = "alice",
            Email = "alice@example.com",
            Password = "Password123!"
        };

        _userRepoMock.Setup(r => r.GetByUsernameAsync("alice"))
            .ReturnsAsync(new User { Id = 1, Username = "alice", Email = "other@example.com", PasswordHash = "h" });

        var ex = await Assert.ThrowsAsync<ConflictException>(() => _service.RegisterAsync(dto));
        Assert.Equal(ErrorCodes.AuthUsernameExists, ex.Message);
    }

    [Fact]
    public async Task RegisterAsync_DuplicateEmail_ThrowsConflictException()
    {
        var dto = new RegisterRequestDto
        {
            Username = "alice2",
            Email = "alice@example.com",
            Password = "Password123!"
        };

        _userRepoMock.Setup(r => r.GetByUsernameAsync("alice2")).ReturnsAsync((User?)null);
        _userRepoMock.Setup(r => r.GetByEmailAsync("alice@example.com"))
            .ReturnsAsync(new User { Id = 1, Username = "alice", Email = "alice@example.com", PasswordHash = "h" });

        var ex = await Assert.ThrowsAsync<ConflictException>(() => _service.RegisterAsync(dto));
        Assert.Equal(ErrorCodes.AuthEmailExists, ex.Message);
    }

    [Theory]
    [InlineData("alice")]
    [InlineData("alice@example.com")]
    public async Task LoginAsync_ByUsernameOrEmail_RotatesRefreshTokenAndReturnsTokens(string identifier)
    {
        var user = new User
        {
            Id = 7,
            Username = "alice",
            Email = "alice@example.com",
            PasswordHash = "stored-hash",
            Role = UserRole.User,
            RefreshTokenHash = "old-hash"
        };

        _userRepoMock.Setup(r => r.GetByUsernameOrEmailAsync(identifier)).ReturnsAsync(user);
        _hasherMock.Setup(h => h.Verify("secret", "stored-hash")).Returns(true);
        _jwtMock.Setup(j => j.GenerateRefreshToken()).Returns("new-refresh");
        _jwtMock.Setup(j => j.HashToken("new-refresh")).Returns("new-refresh-hash");
        _jwtMock.Setup(j => j.GenerateAccessToken(user)).Returns(("new-access", DateTime.UtcNow.AddMinutes(60)));
        _userRepoMock.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);

        var result = await _service.LoginAsync(new LoginRequestDto { UsernameOrEmail = identifier, Password = "secret" });

        Assert.Equal("new-access", result.AccessToken);
        Assert.Equal("new-refresh", result.RefreshToken);
        Assert.Equal("new-refresh-hash", user.RefreshTokenHash);
        _userRepoMock.Verify(r => r.UpdateAsync(user), Times.Once);
        _uowMock.Verify(u => u.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task LoginAsync_InvalidPassword_ThrowsUnauthorizedAccessException()
    {
        var user = new User
        {
            Id = 7,
            Username = "alice",
            Email = "alice@example.com",
            PasswordHash = "stored-hash",
            Role = UserRole.User
        };

        _userRepoMock.Setup(r => r.GetByUsernameOrEmailAsync("alice")).ReturnsAsync(user);
        _hasherMock.Setup(h => h.Verify("wrong", "stored-hash")).Returns(false);

        var ex = await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.LoginAsync(new LoginRequestDto { UsernameOrEmail = "alice", Password = "wrong" }));
        Assert.Equal(ErrorCodes.AuthInvalidCredentials, ex.Message);
    }

    [Fact]
    public async Task RefreshAsync_ValidToken_RotatesRefreshToken()
    {
        var user = new User
        {
            Id = 10,
            Username = "bob",
            Email = "bob@example.com",
            PasswordHash = "pw",
            Role = UserRole.User,
            RefreshTokenHash = "old-hash",
            RefreshTokenExpiry = DateTime.UtcNow.AddDays(3)
        };

        _jwtMock.Setup(j => j.HashToken("incoming-refresh")).Returns("old-hash");
        _userRepoMock.Setup(r => r.GetByRefreshTokenHashAsync("old-hash")).ReturnsAsync(user);
        _jwtMock.Setup(j => j.GenerateRefreshToken()).Returns("rotated-refresh");
        _jwtMock.Setup(j => j.HashToken("rotated-refresh")).Returns("rotated-hash");
        _jwtMock.Setup(j => j.GenerateAccessToken(user)).Returns(("fresh-access", DateTime.UtcNow.AddMinutes(60)));
        _userRepoMock.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);

        var result = await _service.RefreshAsync(new RefreshTokenRequestDto { RefreshToken = "incoming-refresh" });

        Assert.Equal("fresh-access", result.AccessToken);
        Assert.Equal("rotated-refresh", result.RefreshToken);
        Assert.Equal("rotated-hash", user.RefreshTokenHash);
    }

    [Fact]
    public async Task RefreshAsync_ExpiredToken_ThrowsUnauthorizedAccessException()
    {
        var user = new User
        {
            Id = 10,
            Username = "bob",
            Email = "bob@example.com",
            PasswordHash = "pw",
            Role = UserRole.User,
            RefreshTokenHash = "expired-hash",
            RefreshTokenExpiry = DateTime.UtcNow.AddMinutes(-5)
        };

        _jwtMock.Setup(j => j.HashToken("expired-refresh")).Returns("expired-hash");
        _userRepoMock.Setup(r => r.GetByRefreshTokenHashAsync("expired-hash")).ReturnsAsync(user);

        var ex = await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.RefreshAsync(new RefreshTokenRequestDto { RefreshToken = "expired-refresh" }));
        Assert.Equal(ErrorCodes.AuthInvalidRefreshToken, ex.Message);
    }

    [Fact]
    public async Task RefreshAsync_NullExpiry_ThrowsUnauthorizedAccessException()
    {
        var user = new User
        {
            Id = 10,
            Username = "bob",
            Email = "bob@example.com",
            PasswordHash = "pw",
            Role = UserRole.User,
            RefreshTokenHash = "null-expiry-hash",
            RefreshTokenExpiry = null
        };

        _jwtMock.Setup(j => j.HashToken("null-expiry-refresh")).Returns("null-expiry-hash");
        _userRepoMock.Setup(r => r.GetByRefreshTokenHashAsync("null-expiry-hash")).ReturnsAsync(user);

        var ex = await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.RefreshAsync(new RefreshTokenRequestDto { RefreshToken = "null-expiry-refresh" }));
        Assert.Equal(ErrorCodes.AuthInvalidRefreshToken, ex.Message);
    }

    [Fact]
    public async Task RefreshAsync_UnknownToken_ThrowsUnauthorizedAccessException()
    {
        _jwtMock.Setup(j => j.HashToken("unknown")).Returns("unknown-hash");
        _userRepoMock.Setup(r => r.GetByRefreshTokenHashAsync("unknown-hash")).ReturnsAsync((User?)null);

        var ex = await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.RefreshAsync(new RefreshTokenRequestDto { RefreshToken = "unknown" }));
        Assert.Equal(ErrorCodes.AuthInvalidRefreshToken, ex.Message);
    }

    [Fact]
    public async Task LogoutAsync_ClearsRefreshTokenFields()
    {
        var user = new User
        {
            Id = 5,
            Username = "carol",
            Email = "carol@example.com",
            PasswordHash = "pw",
            RefreshTokenHash = "active-hash",
            RefreshTokenExpiry = DateTime.UtcNow.AddDays(5)
        };

        _userRepoMock.Setup(r => r.GetByIdAsync(5)).ReturnsAsync(user);
        _userRepoMock.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);

        await _service.LogoutAsync(5);

        Assert.Null(user.RefreshTokenHash);
        Assert.Null(user.RefreshTokenExpiry);
        _uowMock.Verify(u => u.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task GetMeAsync_ReturnsUserDto_WhenUserExists()
    {
        var user = new User
        {
            Id = 9,
            Username = "dave",
            Email = "dave@example.com",
            PasswordHash = "pw",
            Role = UserRole.Admin
        };

        _userRepoMock.Setup(r => r.GetByIdAsync(9)).ReturnsAsync(user);

        var result = await _service.GetMeAsync(9);

        Assert.NotNull(result);
        Assert.Equal(9, result!.Id);
        Assert.Equal("dave", result.Username);
        Assert.Equal("dave@example.com", result.Email);
        Assert.Equal(UserRole.Admin, result.Role);
    }
}
