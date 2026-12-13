using Infrastructure.Services;
using Xunit;

namespace UnitTests;

public class BcryptPasswordHasherTests
{
    private readonly BcryptPasswordHasher _hasher = new();

    [Fact]
    public void Verify_ValidHash_ReturnsTrue()
    {
        var hash = _hasher.Hash("Password123!");

        Assert.True(_hasher.Verify("Password123!", hash));
    }

    [Fact]
    public void Verify_WrongPassword_ReturnsFalse()
    {
        var hash = _hasher.Hash("Password123!");

        Assert.False(_hasher.Verify("WrongPassword!", hash));
    }

    [Theory]
    [InlineData("legacy-plaintext-password")]
    [InlineData("not-a-valid-bcrypt-hash")]
    [InlineData("")]
    [InlineData("   ")]
    public void Verify_MalformedOrLegacyPlaintextHash_ReturnsFalseWithoutThrowing(string invalidHash)
    {
        Assert.False(_hasher.Verify("Password123!", invalidHash));
    }
}
