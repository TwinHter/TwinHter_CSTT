using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Application.Constants;
using Core.Enums;
using Core.Models;
using Infrastructure.Services;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace UnitTests;

public class JwtTokenServiceTests
{
    private static IConfiguration BuildConfig(Dictionary<string, string?> values) =>
        new ConfigurationBuilder().AddInMemoryCollection(values).Build();

    [Fact]
    public void GenerateAccessToken_WithArrayIssuersAndAudiences_UsesFirstAndContainsExpectedClaims()
    {
        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Jwt:Secret"] = "super_secret_test_key_at_least_32_chars_long!",
            ["Jwt:Issuers:0"] = "TwinLearn.Primary",
            ["Jwt:Issuers:1"] = "TwinLearn.Secondary",
            ["Jwt:Audiences:0"] = "TwinLearn.Web",
            ["Jwt:Audiences:1"] = "TwinLearn.Mobile",
            ["Jwt:AccessTokenExpirationMinutes"] = "30",
            ["Jwt:RefreshTokenExpirationDays"] = "14"
        });

        var service = new JwtTokenService(config);
        var user = new User
        {
            Id = 123,
            Username = "tester",
            Email = "tester@example.com",
            PasswordHash = "hash",
            Role = UserRole.Admin
        };

        var before = DateTime.UtcNow;
        var (tokenString, expiresAt) = service.GenerateAccessToken(user);
        var after = DateTime.UtcNow;

        Assert.False(string.IsNullOrWhiteSpace(tokenString));
        Assert.Equal(14, service.RefreshTokenExpirationDays);
        Assert.InRange(expiresAt, before.AddMinutes(29), after.AddMinutes(31));

        var handler = new JwtSecurityTokenHandler();
        var jwt = handler.ReadJwtToken(tokenString);

        Assert.Equal("TwinLearn.Primary", jwt.Issuer);
        Assert.Contains("TwinLearn.Web", jwt.Audiences);
        Assert.Contains(jwt.Claims, c => c.Type == JwtRegisteredClaimNames.Sub && c.Value == "123");
        Assert.Contains(jwt.Claims, c => c.Type == ClaimTypes.NameIdentifier && c.Value == "123");
        Assert.Contains(jwt.Claims, c => c.Type == JwtRegisteredClaimNames.UniqueName && c.Value == "tester");
        Assert.Contains(jwt.Claims, c => c.Type == ClaimTypes.Name && c.Value == "tester");
        Assert.Contains(jwt.Claims, c => c.Type == ClaimTypes.Email && c.Value == "tester@example.com");
        Assert.Contains(jwt.Claims, c => c.Type == ClaimTypes.Role && c.Value == "Admin");
    }

    [Fact]
    public void GenerateAccessToken_WithCommaSeparatedIssuersAndAudiences_ParsesAndUsesFirst()
    {
        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Jwt:Secret"] = "super_secret_test_key_at_least_32_chars_long!",
            ["Jwt:Issuers"] = " TwinLearn.Csv1 , TwinLearn.Csv2 ",
            ["Jwt:Audiences"] = " TwinLearn.Client1 , TwinLearn.Client2 "
        });

        var jwtSection = config.GetSection("Jwt");
        var issuers = JwtTokenService.ResolveConfigList(jwtSection, "Issuers", "TwinLearn");
        var audiences = JwtTokenService.ResolveConfigList(jwtSection, "Audiences", "TwinLearn.Client");

        Assert.Equal(new[] { "TwinLearn.Csv1", "TwinLearn.Csv2" }, issuers);
        Assert.Equal(new[] { "TwinLearn.Client1", "TwinLearn.Client2" }, audiences);

        var service = new JwtTokenService(config);
        var user = new User
        {
            Id = 5,
            Username = "csvuser",
            Email = "csv@example.com",
            PasswordHash = "hash",
            Role = UserRole.User
        };

        var (tokenString, _) = service.GenerateAccessToken(user);
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(tokenString);

        Assert.Equal("TwinLearn.Csv1", jwt.Issuer);
        Assert.Contains("TwinLearn.Client1", jwt.Audiences);
    }

    [Fact]
    public void Constructor_MissingSecret_ThrowsInvalidOperationExceptionWithErrorCode()
    {
        var config = BuildConfig(new Dictionary<string, string?>());

        var ex = Assert.Throws<InvalidOperationException>(() => new JwtTokenService(config));
        Assert.Equal(ErrorCodes.ConfigJwtSecretInvalid, ex.Message);
    }

    [Fact]
    public void Constructor_ShortSecret_ThrowsInvalidOperationExceptionWithErrorCode()
    {
        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Jwt:Secret"] = "too_short_secret_31_chars_12345"
        });

        var ex = Assert.Throws<InvalidOperationException>(() => new JwtTokenService(config));
        Assert.Equal(ErrorCodes.ConfigJwtSecretInvalid, ex.Message);
    }

    [Fact]
    public void HashToken_ReturnsDeterministicSha256Hex()
    {
        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Jwt:Secret"] = "super_secret_test_key_at_least_32_chars_long!"
        });

        var service = new JwtTokenService(config);
        var hash1 = service.HashToken("sample-token");
        var hash2 = service.HashToken("sample-token");

        Assert.Equal(64, hash1.Length);
        Assert.Equal(hash1, hash2);
    }
}
