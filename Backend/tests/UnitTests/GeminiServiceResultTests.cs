using Core.Models;
using Xunit;

namespace UnitTests;

public class GeminiServiceResultTests
{
    [Fact]
    public void Defaults_AreInitializedCorrectly()
    {
        var result = new GeminiServiceResult();

        Assert.False(result.IsSuccess);
        Assert.Equal(string.Empty, result.ResponseText);
        Assert.Null(result.ErrorMessage);
    }

    [Fact]
    public void Properties_CanBeAssigned()
    {
        var result = new GeminiServiceResult
        {
            IsSuccess = true,
            ResponseText = "ok",
            ErrorMessage = "none",
            ModelVersionUsed = "gemini-2.0-flash",
            ProcessingTimeMs = 123.4
        };

        Assert.True(result.IsSuccess);
        Assert.Equal("ok", result.ResponseText);
        Assert.Equal("none", result.ErrorMessage);
        Assert.Equal("gemini-2.0-flash", result.ModelVersionUsed);
        Assert.Equal(123.4, result.ProcessingTimeMs);
    }
}
