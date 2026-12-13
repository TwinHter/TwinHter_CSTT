using System.Diagnostics;
using System.Security.Claims;

namespace Api.Middleware;

public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        context.Response.OnStarting(() =>
        {
            context.Response.Headers["X-Trace-Id"] = context.TraceIdentifier;
            return Task.CompletedTask;
        });

        var stopwatch = Stopwatch.StartNew();

        try
        {
            await _next(context);
            stopwatch.Stop();

            var path = context.Request.Path.Value ?? "/";
            var statusCode = context.Response.StatusCode;
            var method = context.Request.Method;
            var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "anonymous";
            var role = context.User.FindFirstValue(ClaimTypes.Role) ?? "none";
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var traceId = context.TraceIdentifier;
            var durationMs = stopwatch.ElapsedMilliseconds;

            if (statusCode >= StatusCodes.Status500InternalServerError)
            {
                _logger.LogError(
                    "HTTP {Method} {Path} -> {StatusCode} ({DurationMs}ms) user={UserId} role={Role} traceId={TraceId} ip={ClientIp}",
                    method,
                    path,
                    statusCode,
                    durationMs,
                    userId,
                    role,
                    traceId,
                    clientIp);
            }
            else if (statusCode >= StatusCodes.Status400BadRequest)
            {
                _logger.LogWarning(
                    "HTTP {Method} {Path} -> {StatusCode} ({DurationMs}ms) user={UserId} role={Role} traceId={TraceId} ip={ClientIp}",
                    method,
                    path,
                    statusCode,
                    durationMs,
                    userId,
                    role,
                    traceId,
                    clientIp);
            }
            else
            {
                _logger.LogInformation(
                    "HTTP {Method} {Path} -> {StatusCode} ({DurationMs}ms) user={UserId} role={Role} traceId={TraceId} ip={ClientIp}",
                    method,
                    path,
                    statusCode,
                    durationMs,
                    userId,
                    role,
                    traceId,
                    clientIp);
            }
        }
        catch (Exception ex)
        {
            stopwatch.Stop();

            var method = context.Request.Method;
            var path = context.Request.Path.Value ?? "/";
            var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "anonymous";
            var role = context.User.FindFirstValue(ClaimTypes.Role) ?? "none";
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var traceId = context.TraceIdentifier;

            _logger.LogError(
                ex,
                "HTTP {Method} {Path} -> 500 ({DurationMs}ms) user={UserId} role={Role} traceId={TraceId} ip={ClientIp}",
                method,
                path,
                stopwatch.ElapsedMilliseconds,
                userId,
                role,
                traceId,
                clientIp);

            if (!context.Response.HasStarted)
            {
                context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                context.Response.ContentType = "application/json";

                await context.Response.WriteAsJsonAsync(new
                {
                    service = "backend-api",
                    statusCode = StatusCodes.Status500InternalServerError,
                    code = "BACKEND.UNHANDLED_EXCEPTION",
                    message = ex.Message,
                    traceId,
                    timestamp = DateTime.UtcNow
                });
            }
        }
    }
}
