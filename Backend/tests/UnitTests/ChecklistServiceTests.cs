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

public class ChecklistServiceTests
{
    private readonly Mock<IUnitOfWork> _uowMock = new();
    private readonly Mock<IChecklistRepository> _checklistRepoMock = new();
    private readonly Mock<IProblemRepository> _problemRepoMock = new();
    private readonly IMapper _mapper;
    private readonly ChecklistService _service;

    public ChecklistServiceTests()
    {
        _uowMock.SetupGet(u => u.Checklists).Returns(_checklistRepoMock.Object);
        _uowMock.SetupGet(u => u.Problems).Returns(_problemRepoMock.Object);
        _uowMock.Setup(u => u.SaveChangesAsync()).ReturnsAsync(1);

        var config = new MapperConfiguration(cfg => cfg.AddProfile<MappingProfiles>());
        _mapper = config.CreateMapper();

        _service = new ChecklistService(_uowMock.Object, _mapper);
    }

    [Fact]
    public async Task CreateChecklistAsync_WithProblemId_UsesAuthenticatedUserIdAndCorrectArgOrder()
    {
        var userId = 15;
        var problemId = 99;
        var problem = new Problem { Id = problemId, Title = "Two Sum", Difficulty = 800, Source = ProblemSource.LeetCode };

        _problemRepoMock.Setup(p => p.GetByIdAsync(problemId)).ReturnsAsync(problem);
        _checklistRepoMock.Setup(c => c.GetChecklistByProblemIdAsync(problemId, userId)).ReturnsAsync((Checklist?)null);

        Checklist? saved = null;
        _checklistRepoMock.Setup(c => c.AddAsync(It.IsAny<Checklist>()))
            .Callback<Checklist>(e =>
            {
                e.Id = 7;
                saved = e;
            })
            .Returns(Task.CompletedTask);

        _checklistRepoMock.Setup(c => c.GetByIdWithProblemAsync(7))
            .ReturnsAsync(() => new Checklist
            {
                Id = 7,
                UserId = userId,
                ProblemId = problemId,
                Problem = problem,
                Status = ChecklistStatus.NotCompleted
            });

        var result = await _service.CreateChecklistAsync(userId, new CreateChecklistDto { ProblemId = problemId });

        Assert.NotNull(saved);
        Assert.Equal(userId, saved!.UserId);
        Assert.Equal(problemId, result.ProblemId);
        _checklistRepoMock.Verify(c => c.GetChecklistByProblemIdAsync(problemId, userId), Times.Once);
    }

    [Fact]
    public async Task CreateChecklistAsync_WithNullProblemId_SkipsProblemLookup()
    {
        var userId = 20;
        Checklist? saved = null;

        _checklistRepoMock.Setup(c => c.AddAsync(It.IsAny<Checklist>()))
            .Callback<Checklist>(e =>
            {
                e.Id = 11;
                saved = e;
            })
            .Returns(Task.CompletedTask);

        _checklistRepoMock.Setup(c => c.GetByIdWithProblemAsync(11))
            .ReturnsAsync(() => saved);

        var result = await _service.CreateChecklistAsync(userId, new CreateChecklistDto
        {
            ProblemId = null,
            Description = "Review DP notes"
        });

        Assert.Null(result.ProblemId);
        Assert.Equal("Review DP notes", result.Description);
        Assert.Equal(userId, saved!.UserId);
        _problemRepoMock.Verify(p => p.GetByIdAsync(It.IsAny<int>()), Times.Never);
    }

    [Fact]
    public async Task GetChecklistByIdAsync_DifferentOwner_ReturnsNull()
    {
        _checklistRepoMock.Setup(c => c.GetByIdWithProblemAsync(5))
            .ReturnsAsync(new Checklist { Id = 5, UserId = 100, Description = "Private" });

        var result = await _service.GetChecklistByIdAsync(userId: 200, id: 5);

        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateChecklistAsync_DifferentOwner_ReturnsNullAndDoesNotSave()
    {
        _checklistRepoMock.Setup(c => c.GetByIdAsync(5))
            .ReturnsAsync(new Checklist { Id = 5, UserId = 100, Status = ChecklistStatus.NotCompleted });

        var result = await _service.UpdateChecklistAsync(200, 5, new UpdateChecklistDto { Status = ChecklistStatus.Completed });

        Assert.Null(result);
        _checklistRepoMock.Verify(c => c.UpdateAsync(It.IsAny<Checklist>()), Times.Never);
        _uowMock.Verify(u => u.SaveChangesAsync(), Times.Never);
    }

    [Fact]
    public async Task DeleteChecklistAsync_DifferentOwner_ReturnsFalse()
    {
        _checklistRepoMock.Setup(c => c.GetByIdAsync(5))
            .ReturnsAsync(new Checklist { Id = 5, UserId = 100 });

        var deleted = await _service.DeleteChecklistAsync(userId: 200, id: 5);

        Assert.False(deleted);
        _checklistRepoMock.Verify(c => c.DeleteAsync(It.IsAny<Checklist>()), Times.Never);
    }

    [Fact]
    public async Task DeleteChecklistAsync_SameOwner_DeletesAndReturnsTrue()
    {
        var item = new Checklist { Id = 5, UserId = 100 };
        _checklistRepoMock.Setup(c => c.GetByIdAsync(5)).ReturnsAsync(item);
        _checklistRepoMock.Setup(c => c.DeleteAsync(item)).Returns(Task.CompletedTask);

        var deleted = await _service.DeleteChecklistAsync(userId: 100, id: 5);

        Assert.True(deleted);
        _checklistRepoMock.Verify(c => c.DeleteAsync(item), Times.Once);
        _uowMock.Verify(u => u.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task CreateChecklistAsync_ProblemNotFound_ThrowsErrorCode()
    {
        _problemRepoMock.Setup(p => p.GetByIdAsync(404)).ReturnsAsync((Problem?)null);

        var ex = await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            _service.CreateChecklistAsync(10, new CreateChecklistDto { ProblemId = 404 }));

        Assert.Equal(ErrorCodes.ProblemNotFound, ex.Message);
    }

    [Fact]
    public async Task CreateChecklistAsync_DuplicateProblem_ThrowsErrorCode()
    {
        var problem = new Problem { Id = 12, Title = "Binary Search", Difficulty = 900, Source = ProblemSource.LeetCode };
        _problemRepoMock.Setup(p => p.GetByIdAsync(12)).ReturnsAsync(problem);
        _checklistRepoMock.Setup(c => c.GetChecklistByProblemIdAsync(12, 10))
            .ReturnsAsync(new Checklist { Id = 3, UserId = 10, ProblemId = 12 });

        var ex = await Assert.ThrowsAsync<ConflictException>(() =>
            _service.CreateChecklistAsync(10, new CreateChecklistDto { ProblemId = 12 }));

        Assert.Equal(ErrorCodes.ChecklistDuplicateProblem, ex.Message);
    }
}
