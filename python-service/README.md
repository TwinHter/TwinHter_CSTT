# TwinLearn — Python AI & Knowledge Base Service

Built with **FastAPI**, providing a **Dual-Engine AI** architecture (deterministic Knowledge Base + Generative LLM via OpenRouter) behind the `.NET 9` Core Backend.

![Python AI Service Architecture](../docs/python-ai-architecture.svg)

## Engines & Capabilities

| Component | How It Works |
| --- | --- |
| **KB Syntax Engine** | Compiles submitted C++ code with sandboxed `g++`, then matches compiler errors against cached regex fix rules. |
| **KB Solver Engine** | Runs **Backward Chaining** graph search over cached States & Steps; supports **Guide Mode** (step-by-step path) and **Practice Mode** (student step validation). |
| **LLM Engine** | Calls OpenRouter API for natural-language explanations and comparative feedback. |
| **In-Memory KB Cache** | Preloads rules, states, and steps from PostgreSQL (`ai_kb_db`) on startup for low-latency lookups. |

## Database Migrations & Seeding (CD)

```bash
# Apply / revert Alembic schema migrations
PYTHONPATH=src python -m alembic upgrade head
PYTHONPATH=src python -m alembic downgrade <revision>

# Idempotent KB dataset seed (syntax_kb.json & solver_kb.json)
PYTHONPATH=src python -m db.seed
```

Exposes `GET /health` for Docker and deployment health gates.
