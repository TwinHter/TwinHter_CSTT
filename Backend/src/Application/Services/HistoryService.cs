using Application.DTOs;
using AutoMapper;
using Core.Models;
using Application.Interfaces;

namespace Application.Services;

public class HistoryService(IUnitOfWork unitOfWork, IMapper mapper)
{
    public async Task<IEnumerable<SearchHistoryDto>> GetSearchHistoriesAsync(int userId, int limit = 20)
    {
        var historyEntities = await unitOfWork.SearchHistories.GetSearchHistoriesByUserIdAsync(userId, limit);
        return mapper.Map<IEnumerable<SearchHistoryDto>>(historyEntities);
    }

    public async Task<bool> DeleteSearchHistoryAsync(int userId, int historyId)
    {
        var historyEntity = await unitOfWork.SearchHistories.GetByIdAsync(historyId);
        if (historyEntity == null || historyEntity.UserId != userId)
            return false;

        await unitOfWork.SearchHistories.DeleteAsync(historyEntity);
        await unitOfWork.SaveChangesAsync();
        return true;
    }

    public async Task<SearchHistoryDto> CreateSearchHistoryAsync(int userId, CreateSearchHistoryDto createDto)
    {
        var now = DateTime.UtcNow;
        var historyEntity = mapper.Map<SearchHistory>(createDto);
        historyEntity.UserId = userId;
        historyEntity.SearchDate = now;
        historyEntity.CreatedAt = now;
        historyEntity.UpdatedAt = now;

        await unitOfWork.SearchHistories.AddAsync(historyEntity);
        await unitOfWork.SaveChangesAsync();

        var newHistoryEntity = await unitOfWork.SearchHistories.GetByIdAsync(historyEntity.Id);
        return mapper.Map<SearchHistoryDto>(newHistoryEntity ?? historyEntity);
    }
}
