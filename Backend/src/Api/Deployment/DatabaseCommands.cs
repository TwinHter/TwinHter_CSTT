using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Api.Deployment;

// One-shot database commands for CD; no API host or seed runs here.
internal static class DatabaseCommands
{
    internal static async Task<int> RunAsync(IConfiguration configuration, string[] args)
    {
        var readCurrent = args.Length == 1 && args[0] == "current";
        var migrate = args.Length is 1 or 2 && args[0] == "migrate";
        if (!readCurrent && !migrate)
        {
            Console.Error.WriteLine("Usage: dotnet Api.dll db current | db migrate [migration-id|0]");
            return 1;
        }

        var connectionString = configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            Console.Error.WriteLine("Missing ConnectionStrings:DefaultConnection.");
            return 1;
        }

        try
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseNpgsql(connectionString);
            if (!readCurrent)
            {
                // Log migration starts only; exclude SQL and connection details.
                options.LogTo(Console.WriteLine, new[]
                {
                    RelationalEventId.MigrationApplying,
                    RelationalEventId.MigrationReverting
                });
            }
            await using var context = new AppDbContext(options.Options);

            if (readCurrent)
            {
                var applied = await context.Database.GetAppliedMigrationsAsync();
                // Print only the revision so the shell can capture it reliably.
                Console.WriteLine(applied.LastOrDefault() ?? "0");
            }
            else
            {
                // No target means latest; a saved migration ID (or 0) enables rollback.
                var target = args.Length == 2 ? args[1] : null;
                var before = (await context.Database.GetAppliedMigrationsAsync()).ToArray();
                Console.WriteLine($"Migration target: {target ?? "latest"}");
                await context.GetService<IMigrator>().MigrateAsync(target);
                var after = (await context.Database.GetAppliedMigrationsAsync()).ToArray();
                var added = after.Except(before).ToArray();
                var removed = before.Except(after).Reverse().ToArray();
                foreach (var migration in added)
                    Console.WriteLine($"Migration applied: {migration}");
                foreach (var migration in removed)
                    Console.WriteLine($"Migration reverted: {migration}");
                if (added.Length == 0 && removed.Length == 0)
                    Console.WriteLine("No migrations needed; database is already at the target revision.");
                Console.WriteLine($"Migration completed: {added.Length} applied, {removed.Length} reverted. Current revision: {after.LastOrDefault() ?? "0"}");
            }

            return 0;
        }
        catch (Exception exception)
        {
            // Do not print connection strings, SQL parameters, or credentials.
            Console.Error.WriteLine($"Database command failed ({exception.GetBaseException().GetType().Name}). Check database connectivity, schema and permissions.");
            return 1;
        }
    }
}
