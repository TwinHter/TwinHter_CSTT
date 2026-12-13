# TwinLearn — Full-Stack C++ Learning Platform & GCP CI/CD Pipeline

[![CI](https://github.com/TwinHter/TwinLearn/actions/workflows/ci.yml/badge.svg)](https://github.com/TwinHter/TwinLearn/actions/workflows/ci.yml)

**TwinLearn** is a microservices-lite C++ learning platform built with **React 19**, **.NET 9 (Clean Architecture)**, **Python FastAPI**, and **PostgreSQL** — engineered with a primary focus on **production-style CI/CD, containerization, automated database migrations with rollback, secret management, and cloud observability on Google Cloud Platform (GCP)**.

---

## Table of Contents

- [Cloud Architecture (GCP)](#cloud-architecture-gcp)
- [CI/CD & Automated Rollback Pipeline](#cicd--automated-rollback-pipeline)
- [Key Engineering & DevOps Highlights](#key-engineering--devops-highlights)
- [Application Features](#application-features)
- [Tech Stack & Repository Structure](#tech-stack--repository-structure)
- [Local Setup & Installation](#local-setup--installation)

---

## Cloud Architecture (GCP)

![TwinLearn GCP Cloud Architecture](./docs/cloud-architecture.svg)

---

## CI/CD & Automated Rollback Pipeline

Every pull request goes through staged security and quality gates (`ci.yml`). Merges into `develop` trigger independent, path-filtered deployment pipelines for **Frontend**, **Backend**, and **Python AI Service**.

![TwinLearn CI/CD and Auto-Rollback Pipeline](./docs/cicd-pipeline.svg)

### Workflow Summary

| Workflow | Trigger | Auth Mechanism | Key Capabilities |
| --- | --- | --- | --- |
| [ci.yml](./.github/workflows/ci.yml) | PR → `develop`, `main`, `release/**` | GitHub Runner | Path filtering, Gitleaks (blocking), Trivy FS & Docker image scan, lint, build, unit tests, summary gate |
| [cd-fe-gcp-dev.yml](./.github/workflows/cd-fe-gcp-dev.yml) | Push `develop` (`Frontend/**`) | **WIF / OIDC** (keyless) | Vite build, Firebase Hosting deploy, post-deploy HTTP smoke check |
| [cd-be-gcp-dev.yml](./.github/workflows/cd-be-gcp-dev.yml) | Push `develop` (`Backend/**`) | **WIF / OIDC** (registry) + Deploy SSH | SHA-tagged image push, runtime EF Core migration (`Api.dll db migrate`), health gate, auto-rollback |
| [cd-ai-gcp-dev.yml](./.github/workflows/cd-ai-gcp-dev.yml) | Push `develop` (`python-service/**`) | **WIF / OIDC** (registry) + Deploy SSH | SHA-tagged image push, runtime Alembic migration + idempotent KB seed, health gate, auto-rollback |

---

## Key Engineering & DevOps Highlights

- **Immutable Artifacts & Zero On-Server Builds:** Production VM never pulls source code or runs `docker build`. All images are built once in GitHub Actions, tagged with `GITHUB_SHA`, and stored in **GCP Artifact Registry** with cleanup policies.
- **Keyless Cloud Auth (WIF / OIDC):** GitHub Actions authenticates to GCP for Firebase Hosting and Artifact Registry using short-lived OIDC tokens via Workload Identity Federation — no static GCP service account JSON keys.
- **Versioned Runtime Secrets:** Sensitive runtime values (`ConnectionStrings__DefaultConnection`, `Jwt__Secret`, `DB_PASSWORD`, `LLM_API_KEY`) are managed in **GCP Secret Manager** and pulled by pinned version during deployment via the VM's least-privilege IAM Service Account.
- **Safe Runtime Migrations & Automatic Rollback:** Database migrations run as isolated one-shot containers *before* replacing the live container. If the new container fails its Docker `/health` check, the deploy script automatically reverts the database schema to the saved revision and restores the previous image and secrets.
- **Automatic HTTPS & Reverse Proxy:** **Caddy** terminates TLS (Let's Encrypt) on ports `80`/`443` and proxies traffic over the internal Docker bridge network to the `.NET 9` API (`:8080`), leaving backend and AI containers unexposed publicly.
- **Cloud Observability:** **Google Cloud Ops Agent** streams host metrics (CPU, RAM, Disk) and parsed Docker JSON container logs to **Cloud Monitoring** and **Cloud Logging**, paired with an **Uptime Check** probing `/health` every 5 minutes with Email alerting.

---

## Application Features

- **Authentication & Data Isolation:** JWT access/refresh token authentication with BCrypt password hashing, automatic starter checklist seeding on registration, public landing page, and per-user ownership on checklists and AI history.
- **Dual-Engine AI Assistant:**
  1. **Knowledge-Based Engine (KB):** Rule-based C++ syntax verification (with local `g++` compilation) and graph-search problem-solving guidance backed by a PostgreSQL knowledge base.
  2. **LLM Engine:** OpenRouter integration for contextual natural-language explanations.
- **Smart Learning Tools:** Curated C++ problem bank, personal progress checklists, AI interaction history tracking, and Light/Dark theme support.

<details>
<summary>Original Application System Diagram & Presentation</summary>

![System Overview](./docs/system.png)

For full domain details, see [Slide](./docs/CSTT.pdf).

</details>

---

## Tech Stack & Repository Structure

| Directory | Area | Stack |
| --- | --- | --- |
| [`Frontend/`](./Frontend/README.md) | Web UI | React 19, TypeScript, Vite 7, Tailwind CSS 3, Radix UI, TanStack Query, Axios |
| [`Backend/`](./Backend/README.md) | Core API | .NET 9 Web API, Clean Architecture, EF Core, Npgsql, AutoMapper, xUnit |
| [`python-service/`](./python-service/README.md) | AI Service | Python 3.12, FastAPI, SQLModel, Alembic, OpenAI/OpenRouter SDK, `g++` |
| [`infra/`](./infra) & [`compose.yaml`](./compose.yaml) | Local Databases & Stack | Docker Compose `include` with separate PostgreSQL instances (`app-db`, `ai-db`) |
| [`.github/workflows/`](./.github/workflows) | CI/CD | GitHub Actions (`ci.yml`, `cd-fe-gcp-dev.yml`, `cd-be-gcp-dev.yml`, `cd-ai-gcp-dev.yml`) |

---

## Local Setup & Installation

### Option A: Run Full Stack with Docker Compose (Recommended)

**1. Configure environment variables**

```bash
cp infra/app-db/.env.example infra/app-db/.env
cp infra/ai-db/.env.example infra/ai-db/.env
cp Backend/.env.example Backend/.env
cp python-service/.env.example python-service/.env
cp Frontend/.env.example Frontend/.env
```

Update the copied `.env` files with your local values:
- `Backend/.env`: `ConnectionStrings__DefaultConnection`, `Jwt__Secret` (**minimum 32 characters**), `Cors__AllowedOrigins`
- `python-service/.env`: `DB_PASSWORD`, `LLM_API_KEY`, `LLM_MODEL`
- `infra/*/.env`: `APP_DB_PASSWORD`, `AI_DB_PASSWORD` (and optional `DATA_DIR`)

**2. Create the shared Docker network**

```bash
docker network create twinlearn-net
```

**3. Start Databases, AI Service, and Core Backend**

```bash
docker compose up -d --build
```

<details>
<summary>Or start individual stacks separately</summary>

```bash
docker compose -f infra/app-db/compose.yaml up -d
docker compose -f infra/ai-db/compose.yaml up -d
docker compose -f python-service/compose.yaml up -d --build
docker compose -f Backend/compose.yaml up -d --build
```

</details>

**4. Run Frontend (React + Vite)**

```bash
cd Frontend
npm install
npm run dev
```

---

### Option B: Run Services Locally (Without App Containers)

**1. Start PostgreSQL databases via Docker**

```bash
docker network create twinlearn-net
docker compose -f infra/app-db/compose.yaml up -d
docker compose -f infra/ai-db/compose.yaml up -d
```

**2. Run AI Service (Python FastAPI)**

```bash
cd python-service
python -m venv venv
source venv/bin/activate # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Configure `python-service/.env` with `DB_HOST=127.0.0.1` and `DB_PORT=5433` (matching `infra/ai-db`), then run migrations, seed, and start the server:

```bash
PYTHONPATH=src python -m alembic upgrade head
PYTHONPATH=src python -m db.seed
cd src && python -m uvicorn main:app --reload
```

**3. Run Core Backend (.NET 9)**

`Backend/src/Api/appsettings.json` and `Backend/src/Api/appsettings.*.json` are gitignored. Configure `ConnectionStrings:DefaultConnection`, `Jwt:Secret` (>= 32 chars), and `Cors:AllowedOrigins` using either:

- Copy `Backend/src/Api/appsettings.example.json` to `Backend/src/Api/appsettings.Development.json` and update your local values.
- Or configure with `dotnet user-secrets`:
  ```bash
  cd Backend/src/Api
  dotnet user-secrets init
  dotnet user-secrets set "ConnectionStrings:DefaultConnection" "host=localhost;port=5432;database=cstt_db;username=twinhter;password=your_password;"
  dotnet user-secrets set "Jwt:Secret" "replace_with_a_random_secret_at_least_32_chars"
  dotnet user-secrets set "Cors:AllowedOrigins" "http://localhost:5173,http://127.0.0.1:5173"
  ```

Start the API:

```bash
cd Backend/src/Api
dotnet restore
dotnet run
```

*Default local endpoints: Backend `http://localhost:5058`, Python AI Service `http://localhost:8000`, Frontend `http://localhost:5173`.*

---

*Built for engineering learning, CI/CD practice, and portfolio demonstration.*
