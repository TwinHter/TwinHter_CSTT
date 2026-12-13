using Application.DTOs;
using Application.Interfaces;
using Application.Mappings;
using Application.Services;
using AutoMapper;
using Core.Enums;
using Core.Models;
using Moq;
using Xunit;

namespace UnitTests;

public class HistoryServiceTests
{
    private readonly Mock<IUnitOfWork> _uowMock = new();
    private readonly Mock<ISearchHistoryRepository> _historyRepoMock = new();
    private readonly IMapper _mapper;
    private readonly HistoryService _service;

    public HistoryServiceTests()
    {
        _uowMock.SetupGet(u => u.SearchHistories).Returns(_historyRepoMock.Object);
        _uowMock.Setup(u => u.SaveChangesAsync()).ReturnsAsync(1);

        var config = new MapperConfiguration(cfg => cfg.AddProfile<MappingProfiles>());
        _mapper = config.CreateMapper();

        _service = new HistoryService(_uowMock.Object, _mapper);
    }

    [Fact]
    public async Task GetSearchHistoriesAsync_ScopedToUserId()
    {
        var userId = 33;
        var items = new List<SearchHistory>
        {
            new()
            {
                Id = 1,
                UserId = userId,
                Query = "quicksort",
                Response = "O(n log n)",
                EngineUsed = EngineType.Gemini,
                SearchDate = DateTime.UtcNow
            }
        };

        _historyRepoMock.Setup(r => r.GetSearchHistoriesByUserIdAsync(userId, 10)).ReturnsAsync(items);

        var result = (await _service.GetSearchHistoriesAsync(userId, 10)).ToList();

        Assert.Single(result);
        Assert.Equal("quicksort", result[0].UserInput);
        _historyRepoMock.Verify(r => r.GetSearchHistoriesByUserIdAsync(userId, 10), Times.Once);
    }

    [Fact]
    public async Task DeleteSearchHistoryAsync_DifferentOwner_ReturnsFalse()
    {
        _historyRepoMock.Setup(r => r.GetByIdAsync(8))
            .ReturnsAsync(new SearchHistory
            {
                Id = 8,
                UserId = 10,
                SearchDate = DateTime.UtcNow
            });

        var deleted = await _service.DeleteSearchHistoryAsync(userId: 99, historyId: 8);

        Assert.False(deleted);
        _historyRepoMock.Verify(r => r.DeleteAsync(It.IsAny<SearchHistory>()), Times.Never);
    }

    [Fact]
    public async Task DeleteSearchHistoryAsync_SameOwner_DeletesAndReturnsTrue()
    {
        var entity = new SearchHistory
        {
            Id = 8,
            UserId = 10,
            SearchDate = DateTime.UtcNow
        };

        _historyRepoMock.Setup(r => r.GetByIdAsync(8)).ReturnsAsync(entity);
        _historyRepoMock.Setup(r => r.DeleteAsync(entity)).Returns(Task.CompletedTask);

        var deleted = await _service.DeleteSearchHistoryAsync(userId: 10, historyId: 8);

        Assert.True(deleted);
        _historyRepoMock.Verify(r => r.DeleteAsync(entity), Times.Once);
        _uowMock.Verify(u => u.SaveChangesAsync(), Times.Once);
    }
}
