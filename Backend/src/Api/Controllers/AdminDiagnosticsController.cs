using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

public record DiagnosticErrorRequest(string? Mode = "random_any", int? StatusCode = null, string? Scenario = null);

public record DiagnosticSlowRequest(string? Target = "backend", int? DelayMs = 1500);

[ApiController]
[Route("api/admin/diagnostics")]
[Authorize(Roles = "Admin")]
public class AdminDiagnosticsController : ControllerBase
{
    private const string PythonClientName = "PythonDiagnostics";

    private sealed record ErrorTemplate(string Code, string Message);

    private static readonly int[] Random4xxStatuses = [400, 403, 404, 409, 422, 429];
    private static readonly int[] Random5xxStatuses = [500, 502, 503];
    private static readonly int[] RandomAnyStatuses = [400, 403, 404, 409, 422, 429, 500, 502, 503];

    private static readonly string[] UnhandledMessages =
    [
        "Simulated unhandled NullReference-style state fault in recommendation pipeline.",
        "Simulated unhandled InvalidOperationException while committing learning session state.",
        "Simulated unhandled worker dispatch failure during asynchronous problem indexing."
    ];

    private static readonly Dictionary<int, ErrorTemplate[]> ErrorTemplates = new()
    {
        [400] =
        [
            new("BACKEND.BAD_REQUEST", "Malformed filter payload: difficulty range must be between 1 and 5."),
            new("BACKEND.INVALID_QUERY", "Invalid pagination parameter: pageSize cannot exceed 100."),
            new("BACKEND.SCHEMA_MISMATCH", "Required field 'topicId' is missing or has an unsupported format.")
        ],
        [401] =
        [
            new("BACKEND.UNAUTHORIZED", "Access token has expired and must be refreshed before retrying."),
            new("BACKEND.TOKEN_INVALID", "JWT signature verification failed for the supplied credentials."),
            new("BACKEND.SESSION_REVOKED", "Authentication session was invalidated by a recent security event.")
        ],
        [403] =
        [
            new("BACKEND.FORBIDDEN", "Caller lacks the required elevated role for this administrative operation."),
            new("BACKEND.SCOPE_DENIED", "Access to target checklist resource is restricted to the resource owner."),
            new("BACKEND.POLICY_BLOCKED", "Request blocked by workspace access control policy.")
        ],
        [404] =
        [
            new("BACKEND.PROBLEM_NOT_FOUND", "Requested problem record does not exist or has been archived."),
            new("BACKEND.CHECKLIST_NOT_FOUND", "Target checklist item could not be located in the current workspace."),
            new("BACKEND.TOPIC_NOT_FOUND", "Specified topic identifier was not found in the curriculum catalog.")
        ],
        [409] =
        [
            new("BACKEND.CONFLICT_DUPLICATE", "A problem entry with the same canonical slug already exists."),
            new("BACKEND.CONCURRENCY_CONFLICT", "Optimistic concurrency conflict detected while updating checklist progress."),
            new("BACKEND.STATE_CONFLICT", "Operation cannot proceed because the resource is currently locked by another transaction.")
        ],
        [422] =
        [
            new("BACKEND.UNPROCESSABLE_ENTITY", "Semantic validation failed: problem tags contain unrecognized taxonomy entries."),
            new("BACKEND.BUSINESS_RULE_VIOLATION", "Checklist completion date cannot precede the enrollment timestamp."),
            new("BACKEND.INVALID_TRANSITION", "Requested status transition from 'Archived' to 'Active' is not permitted.")
        ],
        [429] =
        [
            new("BACKEND.RATE_LIMITED", "Too many diagnostic requests from this client within the 60-second window."),
            new("BACKEND.QUOTA_EXCEEDED", "AI search burst quota exceeded; retry after the cooldown period."),
            new("BACKEND.THROTTLED", "Request throttled by adaptive concurrency limiter due to traffic spike.")
        ],
        [500] =
        [
            new("BACKEND.INTERNAL_ERROR", "Unexpected failure while hydrating problem recommendations from the store."),
            new("BACKEND.SERIALIZATION_FAULT", "Internal contract serialization error occurred while building response payload."),
            new("BACKEND.DB_EXECUTION_ERROR", "Unhandled database command failure during transactional commit.")
        ],
        [502] =
        [
            new("BACKEND.BAD_GATEWAY", "Received an invalid upstream payload from the downstream recommendation gateway."),
            new("BACKEND.UPSTREAM_PROTOCOL_ERROR", "Upstream service closed the connection unexpectedly before sending headers."),
            new("BACKEND.PROXY_FAILURE", "Downstream dependency returned a corrupted response envelope.")
        ],
        [503] =
        [
            new("BACKEND.SERVICE_UNAVAILABLE", "Database connection pool exhausted; service is temporarily unable to accept requests."),
            new("BACKEND.CIRCUIT_OPEN", "Circuit breaker is open for downstream knowledge-base synchronization."),
            new("BACKEND.OVERLOADED", "Worker queue reached capacity and is shedding non-critical load.")
        ]
    };

    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AdminDiagnosticsController> _logger;

    public AdminDiagnosticsController(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<AdminDiagnosticsController> logger)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpPost("backend-error")]
    public IActionResult SimulateBackendError([FromBody] DiagnosticErrorRequest? request = null)
    {
        var mode = (request?.Mode ?? "random_any").Trim().ToLowerInvariant();

        if (mode == "unhandled")
        {
            var unhandledMessage = UnhandledMessages[Random.Shared.Next(UnhandledMessages.Length)];
            throw new InvalidOperationException(unhandledMessage);
        }

        var chosenStatus = mode switch
        {
            "random_4xx" => Random4xxStatuses[Random.Shared.Next(Random4xxStatuses.Length)],
            "random_5xx" => Random5xxStatuses[Random.Shared.Next(Random5xxStatuses.Length)],
            "specific" => request?.StatusCode is >= 400 and <= 599 ? request.StatusCode.Value : StatusCodes.Status400BadRequest,
            _ => RandomAnyStatuses[Random.Shared.Next(RandomAnyStatuses.Length)]
        };

        var template = PickErrorTemplate(chosenStatus);

        return StatusCode(chosenStatus, new
        {
            service = "backend-api",
            statusCode = chosenStatus,
            code = template.Code,
            message = template.Message,
            scenario = request?.Scenario ?? mode,
            traceId = HttpContext.TraceIdentifier,
            timestamp = DateTime.UtcNow
        });
    }

    [HttpPost("python-error")]
    public async Task<IActionResult> SimulatePythonError(
        [FromBody] DiagnosticErrorRequest? request = null,
        CancellationToken cancellationToken = default)
    {
        var fallbackScenario = request?.Scenario ?? request?.Mode ?? "python_error";
        var pythonOrigin = ResolvePythonOrigin();
        if (pythonOrigin is null)
        {
            _logger.LogWarning(
                "Python diagnostics error simulation aborted: ExternalServices:AiUrl is missing or invalid. traceId={TraceId}",
                HttpContext.TraceIdentifier);

            return StatusCode(StatusCodes.Status502BadGateway, new
            {
                service = "python-service",
                statusCode = StatusCodes.Status502BadGateway,
                code = "PYTHON.UNREACHABLE",
                message = "Could not reach python-service: ExternalServices:AiUrl is not configured or invalid.",
                scenario = fallbackScenario,
                traceId = HttpContext.TraceIdentifier,
                timestamp = DateTime.UtcNow
            });
        }

        try
        {
            var client = _httpClientFactory.CreateClient(PythonClientName);
            using var httpRequest = new HttpRequestMessage(HttpMethod.Post, $"{pythonOrigin}/api/diagnostics/error")
            {
                Content = JsonContent.Create(new
                {
                    mode = request?.Mode ?? "random_any",
                    status_code = request?.StatusCode,
                    scenario = request?.Scenario
                })
            };
            httpRequest.Headers.TryAddWithoutValidation("X-Request-Id", HttpContext.TraceIdentifier);

            using var response = await client.SendAsync(httpRequest, cancellationToken);
            var statusCode = (int)response.StatusCode;
            var rawBody = await response.Content.ReadAsStringAsync(cancellationToken);

            var (code, message, scenario) = ParsePythonErrorResponse(rawBody, statusCode, fallbackScenario);

            return StatusCode(statusCode, new
            {
                service = "python-service",
                statusCode,
                code,
                message,
                scenario,
                traceId = HttpContext.TraceIdentifier,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            _logger.LogError(
                ex,
                "Failed to reach python-service for error diagnostics. traceId={TraceId}",
                HttpContext.TraceIdentifier);

            return StatusCode(StatusCodes.Status502BadGateway, new
            {
                service = "python-service",
                statusCode = StatusCodes.Status502BadGateway,
                code = "PYTHON.UNREACHABLE",
                message = $"Could not reach python-service: {ex.Message}",
                scenario = fallbackScenario,
                traceId = HttpContext.TraceIdentifier,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpPost("slow")]
    public async Task<IActionResult> SimulateSlowResponse(
        [FromBody] DiagnosticSlowRequest? request = null,
        CancellationToken cancellationToken = default)
    {
        var delayMs = Math.Clamp(request?.DelayMs ?? 1500, 100, 5000);

        if (string.Equals(request?.Target, "python", StringComparison.OrdinalIgnoreCase))
        {
            var pythonOrigin = ResolvePythonOrigin();
            if (pythonOrigin is null)
            {
                _logger.LogWarning(
                    "Python diagnostics slow simulation aborted: ExternalServices:AiUrl is missing or invalid. traceId={TraceId}",
                    HttpContext.TraceIdentifier);

                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    service = "python-service",
                    statusCode = StatusCodes.Status502BadGateway,
                    code = "PYTHON.UNREACHABLE",
                    message = "Could not reach python-service: ExternalServices:AiUrl is not configured or invalid.",
                    delayMs,
                    traceId = HttpContext.TraceIdentifier,
                    timestamp = DateTime.UtcNow
                });
            }

            try
            {
                var client = _httpClientFactory.CreateClient(PythonClientName);
                using var httpRequest = new HttpRequestMessage(HttpMethod.Post, $"{pythonOrigin}/api/diagnostics/slow")
                {
                    Content = JsonContent.Create(new { delay_ms = delayMs })
                };
                httpRequest.Headers.TryAddWithoutValidation("X-Request-Id", HttpContext.TraceIdentifier);

                using var response = await client.SendAsync(httpRequest, cancellationToken);
                var statusCode = (int)response.StatusCode;
                var rawBody = await response.Content.ReadAsStringAsync(cancellationToken);

                var (code, message, reportedDelayMs) = ParsePythonSlowResponse(rawBody, statusCode, delayMs);

                return StatusCode(statusCode, new
                {
                    service = "python-service",
                    statusCode,
                    code,
                    message,
                    delayMs = reportedDelayMs,
                    traceId = HttpContext.TraceIdentifier,
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
            {
                _logger.LogError(
                    ex,
                    "Failed to reach python-service for slow diagnostics. traceId={TraceId}",
                    HttpContext.TraceIdentifier);

                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    service = "python-service",
                    statusCode = StatusCodes.Status502BadGateway,
                    code = "PYTHON.UNREACHABLE",
                    message = $"Could not reach python-service: {ex.Message}",
                    delayMs,
                    traceId = HttpContext.TraceIdentifier,
                    timestamp = DateTime.UtcNow
                });
            }
        }

        await Task.Delay(delayMs, cancellationToken);

        return Ok(new
        {
            service = "backend-api",
            statusCode = StatusCodes.Status200OK,
            code = "BACKEND.SLOW_RESPONSE",
            message = $"Simulated backend latency ({delayMs}ms)",
            delayMs,
            traceId = HttpContext.TraceIdentifier,
            timestamp = DateTime.UtcNow
        });
    }

    private string? ResolvePythonOrigin()
    {
        var aiUrl = _configuration["ExternalServices:AiUrl"];
        if (string.IsNullOrWhiteSpace(aiUrl) || !Uri.TryCreate(aiUrl.Trim(), UriKind.Absolute, out var uri))
        {
            return null;
        }

        return uri.GetLeftPart(UriPartial.Authority);
    }

    private static ErrorTemplate PickErrorTemplate(int statusCode)
    {
        if (ErrorTemplates.TryGetValue(statusCode, out var templates) && templates.Length > 0)
        {
            return templates[Random.Shared.Next(templates.Length)];
        }

        return new ErrorTemplate(
            $"BACKEND.SIMULATED_{statusCode}",
            $"Simulated HTTP {statusCode} diagnostic error from backend-api.");
    }

    private static (string Code, string Message, string Scenario) ParsePythonErrorResponse(
        string rawBody,
        int statusCode,
        string fallbackScenario)
    {
        var defaultCode = $"PYTHON.HTTP_{statusCode}";
        var defaultMessage = string.IsNullOrWhiteSpace(rawBody)
            ? $"Python service responded with HTTP {statusCode}."
            : rawBody.Length > 300
                ? rawBody[..300]
                : rawBody;

        if (string.IsNullOrWhiteSpace(rawBody))
        {
            return (defaultCode, defaultMessage, fallbackScenario);
        }

        try
        {
            using var document = JsonDocument.Parse(rawBody);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object)
            {
                return (defaultCode, defaultMessage, fallbackScenario);
            }

            var detailElement = root.TryGetProperty("detail", out var detailProp) ? detailProp : default;

            var code = TryReadString(root, "code")
                ?? (detailElement.ValueKind == JsonValueKind.Object ? TryReadString(detailElement, "code") : null)
                ?? defaultCode;

            var message = TryReadString(root, "message")
                ?? (detailElement.ValueKind == JsonValueKind.Object ? TryReadString(detailElement, "message") : null)
                ?? (detailElement.ValueKind == JsonValueKind.String ? detailElement.GetString() : null)
                ?? defaultMessage;

            var scenario = TryReadString(root, "scenario")
                ?? (detailElement.ValueKind == JsonValueKind.Object ? TryReadString(detailElement, "scenario") : null)
                ?? fallbackScenario;

            return (code, message, scenario);
        }
        catch (JsonException)
        {
            return (defaultCode, defaultMessage, fallbackScenario);
        }
    }

    private static (string Code, string Message, int DelayMs) ParsePythonSlowResponse(
        string rawBody,
        int statusCode,
        int requestedDelayMs)
    {
        var defaultCode = statusCode >= 400 ? $"PYTHON.HTTP_{statusCode}" : "PYTHON.SLOW_RESPONSE";
        var defaultMessage = statusCode >= 400
            ? $"Python service responded with HTTP {statusCode}."
            : $"Simulated python latency ({requestedDelayMs}ms)";

        if (string.IsNullOrWhiteSpace(rawBody))
        {
            return (defaultCode, defaultMessage, requestedDelayMs);
        }

        try
        {
            using var document = JsonDocument.Parse(rawBody);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object)
            {
                return (defaultCode, defaultMessage, requestedDelayMs);
            }

            var detailElement = root.TryGetProperty("detail", out var detailProp) ? detailProp : default;

            var code = TryReadString(root, "code")
                ?? (detailElement.ValueKind == JsonValueKind.Object ? TryReadString(detailElement, "code") : null)
                ?? defaultCode;

            var message = TryReadString(root, "message")
                ?? (detailElement.ValueKind == JsonValueKind.Object ? TryReadString(detailElement, "message") : null)
                ?? (detailElement.ValueKind == JsonValueKind.String ? detailElement.GetString() : null)
                ?? defaultMessage;

            var delayMs = TryReadInt(root, "delayMs")
                ?? TryReadInt(root, "delay_ms")
                ?? requestedDelayMs;

            return (code, message, delayMs);
        }
        catch (JsonException)
        {
            return (defaultCode, defaultMessage, requestedDelayMs);
        }
    }

    private static string? TryReadString(JsonElement element, string propertyName)
    {
        if (element.TryGetProperty(propertyName, out var property) && property.ValueKind == JsonValueKind.String)
        {
            var value = property.GetString();
            if (!string.IsNullOrWhiteSpace(value))
            {
                return value;
            }
        }

        return null;
    }

    private static int? TryReadInt(JsonElement element, string propertyName)
    {
        if (element.TryGetProperty(propertyName, out var property) && property.ValueKind == JsonValueKind.Number && property.TryGetInt32(out var value))
        {
            return value;
        }

        return null;
    }
}
