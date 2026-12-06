using Application.Constants;
using Application.DTOs;
using Application.Exceptions;
using AutoMapper;
using Core.Enums;
using Application.Interfaces;
using Core.Models;

namespace Application.Services;

public class ChecklistService(IUnitOfWork unitOfWork, IMapper mapper)
{
    public async Task<IEnumerable<ChecklistDto>> GetChecklistAsync(int userId)
    {
        var checklistEntities = await unitOfWork.Checklists.GetChecklistsByUserIdAsync(userId);
        return mapper.Map<IEnumerable<ChecklistDto>>(checklistEntities);
    }

    public async Task<ChecklistDto> CreateChecklistAsync(int userId, CreateChecklistDto createDto)
    {
        if (createDto.ProblemId.HasValue)
        {
            var problemExists = await unitOfWork.Problems.GetByIdAsync(createDto.ProblemId.Value);
            if (problemExists == null)
                throw new KeyNotFoundException(ErrorCodes.ProblemNotFound);

            var existingItem = await unitOfWork.Checklists.GetChecklistByProblemIdAsync(createDto.ProblemId.Value, userId);
            if (existingItem != null)
                throw new ConflictException(ErrorCodes.ChecklistDuplicateProblem);
        }

        var checklistEntity = mapper.Map<Checklist>(createDto);
        checklistEntity.UserId = userId;
        checklistEntity.LastUpdated = DateTime.UtcNow;
        checklistEntity.Status = ChecklistStatus.NotCompleted;

        await unitOfWork.Checklists.AddAsync(checklistEntity);
        await unitOfWork.SaveChangesAsync();

        var created = await GetChecklistByIdAsync(userId, checklistEntity.Id);
        return created ?? mapper.Map<ChecklistDto>(checklistEntity);
    }

    public async Task<ChecklistDto?> UpdateChecklistAsync(int userId, int id, UpdateChecklistDto updateDto)
    {
        var checklistEntity = await unitOfWork.Checklists.GetByIdAsync(id);
        if (checklistEntity == null || checklistEntity.UserId != userId)
            return null;

        if (updateDto.Description != null)
        {
            checklistEntity.Description = updateDto.Description;
        }
        checklistEntity.Status = updateDto.Status;
        checklistEntity.LastUpdated = DateTime.UtcNow;

        await unitOfWork.Checklists.UpdateAsync(checklistEntity);
        await unitOfWork.SaveChangesAsync();

        return mapper.Map<ChecklistDto>(checklistEntity);
    }

    public async Task<ChecklistDto?> GetChecklistByIdAsync(int userId, int id)
    {
        var entity = await unitOfWork.Checklists.GetByIdWithProblemAsync(id);
        if (entity == null || entity.UserId != userId)
            return null;

        return mapper.Map<ChecklistDto>(entity);
    }

    public async Task<bool> DeleteChecklistAsync(int userId, int id)
    {
        var checklistEntity = await unitOfWork.Checklists.GetByIdAsync(id);
        if (checklistEntity == null || checklistEntity.UserId != userId)
            return false;

        await unitOfWork.Checklists.DeleteAsync(checklistEntity);
        await unitOfWork.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<ChecklistDto>> GetChecklistsByStatus(int userId, ChecklistStatus status)
    {
        var checklistEntities = await unitOfWork.Checklists.GetChecklistsByStatusAsync(status, userId);
        return mapper.Map<IEnumerable<ChecklistDto>>(checklistEntities);
    }
}
