using System.ComponentModel.DataAnnotations;
using Core.Enums;

namespace Application.DTOs;

public class ChecklistDto
{
    public int Id { get; set; }
    public ChecklistStatus Status { get; set; }
    public DateTime LastUpdated { get; set; }

    public int? ProblemId { get; set; }

    public ProblemDto? Problem { get; set; }

    public string? Description { get; set; }
}
public class CreateChecklistDto
{
    [Range(1, int.MaxValue)]
    public int? ProblemId { get; set; }

    [StringLength(1000)]
    public string? Description { get; set; } // Raw text if not provided problem id, empty otherwise
}
public class UpdateChecklistDto
{
    [Required]
    [EnumDataType(typeof(ChecklistStatus))]
    public ChecklistStatus Status { get; set; }

    [StringLength(1000)]
    public string? Description { get; set; }
}