# TwinLearn — Core Backend (.NET 9)

Built with **ASP.NET Core 9** following **Clean Architecture**, handling authentication, business logic, PostgreSQL persistence, and orchestration with the Python AI Service.

![Backend Clean Architecture](../docs/backend-architecture.svg)

## Layer Summary

| Layer | Responsibilities |
| --- | --- |
| **API (`src/Api`)** | REST Controllers, JWT Bearer Auth & resource ownership, Swagger Bearer UI, `GET /health` |
| **Application (`src/Application`)** | Feature services (`Auth`, `Problem`, `Checklist`, `History`, `Ai`, `Topic`, `Metadata`), DTOs, AutoMapper, interfaces |
| **Domain (`src/Core`)** | Entities (`User`, `Problem`, `Topic`, `Checklist`, `SearchHistory`) and enums |
| **Infrastructure (`src/Infrastructure`)** | EF Core / Npgsql, `DataSeeder`, `JwtTokenService`, `BcryptPasswordHasher`, typed AI HTTP clients (`IGeminiService`, `IKbService`) |

## Deployment & Migration CLI

One-shot database commands invoked by the CD pipeline (`deploy.sh`) without starting the web host:

```bash
# Read current applied EF Core migration ID (rollback checkpoint)
dotnet Api.dll db current

# Apply latest migrations (or revert to a saved migration ID on rollback)
dotnet Api.dll db migrate [migration-id|0]
```
