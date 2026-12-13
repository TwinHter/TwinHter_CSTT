using System.Text;
using Application.Constants;
using Application.Interfaces;
using Application.Mappings;
using Application.Services;
using Infrastructure.Data;
using Infrastructure.Repositories;
using Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

// Database commands run before API service registration, CORS, migration and seed.
var isDatabaseCommand = args.Length > 0 && args[0] == "db";
var builder = WebApplication.CreateBuilder(isDatabaseCommand ? Array.Empty<string>() : args);
if (isDatabaseCommand)
{
    Environment.ExitCode = await Api.Deployment.DatabaseCommands.RunAsync(builder.Configuration, args[1..]);
    return;
}

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Cấu hình này bảo .NET serialize Enums thành String
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter JWT Bearer token."
    });
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Configure PostgreSQL Database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddAutoMapper(typeof(MappingProfiles));

builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddScoped<IProblemRepository, ProblemRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ITopicRepository, TopicRepository>();
builder.Services.AddScoped<IChecklistRepository, ChecklistRepository>();
builder.Services.AddScoped<ISearchHistoryRepository, SearchHistoryRepository>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

builder.Services.AddHttpClient<IGeminiService, GeminiService_v2>();
builder.Services.AddHttpClient<IKbService, KbService_v2>();
builder.Services.AddHttpClient<IMetadataRepository, MetadataRepository>();
builder.Services.AddHttpClient("PythonDiagnostics", client =>
{
    client.Timeout = TimeSpan.FromSeconds(15);
});

builder.Services.AddSingleton<IPasswordHasher, BcryptPasswordHasher>();
builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ProblemService>();
builder.Services.AddScoped<TopicService>();
builder.Services.AddScoped<ChecklistService>();
builder.Services.AddScoped<HistoryService>();
builder.Services.AddScoped<AiService>();
builder.Services.AddScoped<MetadataService>();

var jwtSection = builder.Configuration.GetSection("Jwt");
var jwtSecret = jwtSection["Secret"];
if (string.IsNullOrWhiteSpace(jwtSecret) || jwtSecret.Length < 32)
{
    throw new InvalidOperationException(ErrorCodes.ConfigJwtSecretInvalid);
}

var jwtIssuers = JwtTokenService.ResolveConfigList(jwtSection, "Issuers", "TwinLearn");
var jwtAudiences = JwtTokenService.ResolveConfigList(jwtSection, "Audiences", "TwinLearn.Client");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuers = jwtIssuers,
            ValidAudiences = jwtAudiences,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

builder.Services.AddAuthorization();

var corsAllowedOriginsRaw = builder.Configuration["Cors:AllowedOrigins"];
var allowedOrigins = corsAllowedOriginsRaw?
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

if (allowedOrigins is null || allowedOrigins.Length == 0)
{
    throw new InvalidOperationException("Missing required configuration: Cors:AllowedOrigins");
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins(allowedOrigins)
             .AllowAnyHeader()
             .AllowAnyMethod()
             .WithExposedHeaders("X-Trace-Id");
    });
});
var app = builder.Build();

app.UseCors("AllowReactApp");
app.UseMiddleware<Api.Middleware.RequestLoggingMiddleware>();
// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (app.Environment.IsDevelopment() || builder.Configuration.GetValue<bool>("AUTO_MIGRATE"))
{
    using (var scope = app.Services.CreateScope())
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        try
        {
            logger.LogInformation("Đang chạy database migrations...");
            dbContext.Database.Migrate();
            logger.LogInformation("Migrations hoàn tất.");

            logger.LogInformation("Đang seeding database...");
            DataSeeder.Seed(dbContext);
            logger.LogInformation("Seeding hoàn tất.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Lỗi khi chạy migrate hoặc seed database.");
            throw;
        }
    }
}

var isHttpOnlyContainer =
    string.Equals(Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER"), "true", StringComparison.OrdinalIgnoreCase) &&
    string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("ASPNETCORE_HTTPS_PORTS"));

if (!isHttpOnlyContainer)
{
    app.UseHttpsRedirection();
}

app.UseAuthentication();
app.UseAuthorization();

// Liveness endpoint used by Docker deployment health checks.
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapControllers();

app.Run();
