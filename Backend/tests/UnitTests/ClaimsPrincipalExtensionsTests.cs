using System.Security.Claims;
using Api.Extensions;
using Application.Constants;
using Xunit;

namespace UnitTests;

public class ClaimsPrincipalExtensionsTests
{
    [Fact]
    public void GetUserId_ValidNameIdentifierClaim_ReturnsUserId()
    {
        var principal = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, "42")],
            "TestAuth"));

        var userId = principal.GetUserId();

        Assert.Equal(42, userId);
    }

    [Fact]
    public void GetUserId_MissingClaim_ThrowsUnauthorizedAccessException()
    {
        var principal = new ClaimsPrincipal(new ClaimsIdentity());

        var ex = Assert.Throws<UnauthorizedAccessException>(() => principal.GetUserId());
        Assert.Equal(ErrorCodes.AuthUnauthorized, ex.Message);
    }

    [Fact]
    public void GetUserId_NonNumericClaim_ThrowsUnauthorizedAccessException()
    {
        var principal = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, "not-a-number")],
            "TestAuth"));

        var ex = Assert.Throws<UnauthorizedAccessException>(() => principal.GetUserId());
        Assert.Equal(ErrorCodes.AuthUnauthorized, ex.Message);
    }
}
