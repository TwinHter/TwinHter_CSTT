using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Application.DTOs;
using Core.Enums;

namespace Application.DTOs;

public class ProblemDto
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public int Difficulty { get; set; }
    public string? Description { get; set; }
    public string? Link { get; set; }
    [JsonConverter(typeof(JsonStringEnumConverter))]

    public ProblemSource Source { get; set; }
    public string? SolutionCode { get; set; }

    public ICollection<TopicDto> Topics { get; set; } = new List<TopicDto>();
}
public class CreateProblemDto
{
    [Required]
    [StringLength(200, MinimumLength = 1)]
    public required string Title { get; set; }

    [Range(0, 5000)]
    public int Difficulty { get; set; }

    [StringLength(5000)]
    public string? Description { get; set; }

    [Url]
    [StringLength(500)]
    public string? Link { get; set; }

    [EnumDataType(typeof(ProblemSource))]
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public ProblemSource Source { get; set; }

    [StringLength(20000)]
    public string? SolutionCode { get; set; }

    public ICollection<int> TopicIds { get; set; } = new List<int>();
}
public class UpdateProblemDto
{
    [StringLength(200, MinimumLength = 1)]
    public string? Title { get; set; }

    [Range(0, 5000)]
    public int Difficulty { get; set; }

    [StringLength(5000)]
    public string? Description { get; set; }

    [Url]
    [StringLength(500)]
    public string? Link { get; set; }

    [EnumDataType(typeof(ProblemSource))]
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public ProblemSource Source { get; set; }

    [StringLength(20000)]
    public string? SolutionCode { get; set; }

    public ICollection<int> TopicIds { get; set; } = new List<int>();
}

public class ProblemFilterDto
{
    public int? TopicId { get; set; }
    public int? MinDiff { get; set; }
    public int? MaxDiff { get; set; }
    public string? Title { get; set; }
    public string? Source { get; set; }
    public int? SortOrder { get; set; }
}
