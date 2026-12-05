# TwinLearn Agent Rules

Reply to the user in concise Vietnamese. Keep rules, prompts, and configs in concise English.

## Project Map

| Path | Area | Stack / Entry | CI Workflow |
| --- | --- | --- | --- |
| `Frontend/` | Web UI | React 19, TS, Vite 7, Tailwind 3, Radix UI, TanStack Query (`src/main.tsx`, `src/App.tsx`, `components/`, `hooks/`, `lib/`) | `TBD` |
| `Backend/` | Core API | .NET 9 Web API, Clean Architecture, EF Core (`Backend.sln`, `src/Api/Api.csproj`, `src/{Core,Application,Infrastructure,PythonScripts}`) | `TBD` |
| `python-service/` | AI Service | Python FastAPI, SQLModel, OpenRouter/OpenAI SDK (`src/main.py`, `src/routes.py`, `src/services/`, `src/db/`, `prompts/`) | `TBD` |
| `docker-compose.yml` | Local DBs | PostgreSQL 15 Alpine (`app-db`, `ai-db`) | `TBD` |
| `infra/` | AWS / IaC | `TBD` | `TBD` |

## Ops & Log Map (No Secrets)

| Service / Component | IaC / Deploy Config | Log Source / CloudWatch Group Prefix | Key Metric / Alarm |
| --- | --- | --- | --- |
| `Frontend` | `TBD` | `TBD` | `TBD` |
| `Backend` (.NET API) | `TBD` | `TBD` | `TBD` |
| `python-service` (FastAPI) | `TBD` | `TBD` | `TBD` |
| `app-db` / `ai-db` (Postgres) | `docker-compose.yml` (local); prod `TBD` | Local `docker logs cstt_app_db` / `cstt_ai_db`; prod `TBD` | `TBD` |

> Never store credentials, tokens, API keys, or sensitive account/resource IDs in this file.

## Token, Batching & Context Discipline

- Consult `Project Map` and `Ops & Log Map` before running searches or AWS `list`/`describe` commands.
- Batch independent file reads or `rg` searches in one turn instead of one-by-one loops; keep subagent work within ~4-6 tool calls when feasible.
- Read files in `<=120`-line chunks; cap shell/log/AWS outputs to `<=60` lines and `<=4-8 KB`.
- Always filter AWS CLI and logs server-side (`--query`, `--max-items`, `--filter-pattern`, `jq`, `tail`) and exclude noise from diffs:
  `git diff -- . ':(exclude)*lock*' ':(exclude)*.min.*' ':(exclude)*.map' ':(exclude)dist/**'`
- Ignore `node_modules`, `dist`, `build`, `.next`, `.terraform`, `vendor`, `bin`, `obj`, `venv`, `__pycache__`, `.git`, lockfiles, and generated files.
- Skip subagents for tiny 1-file tweaks. Disable unused MCP servers via `/mcp`, use `/btw` for side questions, and run `/compact` (or start a fresh session) once `/context` shows tool calls around ~50-60% before auto-compaction triggers.

## Engineering Rules

Applies to app code, UI, CI/CD, and IaC:
1. Choose the simplest direct solution; zero over-engineering or speculative abstractions.
2. Follow the prompt/spec literally; stop and report ambiguities instead of guessing.
3. Reuse existing components, design tokens, modules, and pipeline templates first.
4. Keep git diffs minimal and surgical; never reformat untouched code or refactor outside scope. Update `Project Map` / `Ops & Log Map` ONLY when adding or moving a top-level module, workflow, or log source.
5. NEVER run builds, linters, tests, `terraform plan`, or deploy commands unless explicitly requested.

## AWS & Live Server Safety

- Live AWS and server inspection is strictly read-only (`describe-*`, `list-*`, `get-*`, `filter-log-events`, read-only log `tail`/`grep`).
- NEVER run mutating or destructive commands (`apply`, `deploy`, `delete`, `destroy`, `put`, `update`, `restart`, `rm -rf`, `git reset --hard`) or print secrets, tokens, or credentials.
