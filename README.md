# **🚀 TwinLearn: AI-Powered C++ Learning Platform**

![System Overview](./docs/system.png)

## **📖 Overview**

**TwinLearn** is an educational platform designed to assist students in mastering C++ programming. Backend service follows Clean Architecture principles.

The system is built using a **Microservices-lite architecture** with a Database-per-service pattern.

## **✨ Key Features**

### **🧠 Dual-Engine AI Assistant**

1. **Knowledge-Based Engine (KB):** Uses rule-based logic and internal compilation for precise syntax fixing and logical task solving (Graph Search).
2. **LLM Engine:** Integrates with Large Language Models (via OpenRouter) for natural language explanations and complex context understanding.

### **📚 Smart Learning Tools**

- **AI History Tracking:** Automatically archives all AI interactions , allowing students to review past solutions and learn from mistakes.
- **Interactive Checklists:** Enables users to build and track to visualize progress.
- **Curated Problem Bank:** A structured database of C++ exercises ranging from beginner to advanced levels.

Note: For more details, see [Slide](./docs/CSTT.pdf)

## **🛠️ Tech Stack**

- **Frontend:** ReactTS, Tailwind CSS, TanStack Query. ([More Detail](./Frontend/README.md))
- **Core Backend:** **.NET 9 Web API**, Clean Architecture, Entity Framework Core, AutoMapper. ([More Detail](./Backend/README.md))
- **AI Service:** Python FastAPI, SQLModel ([More Detail](./python-service/README.md))
- **Database:** PostgreSQL (through Docker).

## **🚀 Setup & Installation**

### **Option A: Run with Docker Compose (Recommended)**

**1. Configure environment variables**

```bash
cp infra/app-db/.env.example infra/app-db/.env
cp infra/ai-db/.env.example infra/ai-db/.env
cp Backend/.env.example Backend/.env
cp python-service/.env.example python-service/.env
cp Frontend/.env.example Frontend/.env
```

Update each `.env` file with your local credentials (`APP_DB_PASSWORD`, `AI_DB_PASSWORD` / `DB_PASSWORD`, `LLM_API_KEY`, `LLM_MODEL`, and optionally `DATA_DIR`, `VITE_API_BASE_URL`, or port overrides). Each database stack bind-mounts PostgreSQL data under `${DATA_DIR}/<db>/pgdata` (default `../../docker-data`; relative paths resolve from `infra/<db>/`, so use an absolute path like `/srv/twinlearn/data` on servers).

**2. Create the shared Docker network**

```bash
docker network create twinlearn-net
```

**3. Start all Dockerized services (Databases + AI Service + Core Backend)**

```bash
docker compose up -d --build
```

**Or run individual stacks separately** *(each stack reads its own `.env` automatically)*:

```bash
# App DB only
docker compose -f infra/app-db/compose.yaml up -d

# AI DB only
docker compose -f infra/ai-db/compose.yaml up -d

# AI Service only
docker compose -f python-service/compose.yaml up -d --build

# Core Backend only
docker compose -f Backend/compose.yaml up -d --build
```

**4. Run Frontend (React)**

Ensure `Frontend/.env` is created (see Step 1), then:

```bash
cd Frontend
npm install
npm run dev
```

---

### **Option B: Run Services Locally (Without App Containers)**

**1. Start Databases via Docker**

Ensure `infra/app-db/.env`, `infra/ai-db/.env`, and `twinlearn-net` are created (see Option A), then start only the database stacks:

```bash
docker compose -f infra/app-db/compose.yaml up -d
docker compose -f infra/ai-db/compose.yaml up -d
```

**2. Run AI Service (Python)**

```bash
cd python-service
python -m venv venv
source venv/bin/activate # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Copy `python-service/.env.example` to `python-service/.env`, set `DB_HOST=127.0.0.1` and `DB_PORT=5433`, and fill in `DB_PASSWORD`, `LLM_API_KEY`, `LLM_MODEL` (along with `APP_ENV`, `DB_NAME`, `DB_USER`, `LLM_BASE_URL`, and `CORS_ALLOWED_ORIGINS`), then run:

```bash
cd src
python -m uvicorn main:app --reload
```

**3. Run Core Backend (.NET)**

`Backend/src/Api/appsettings.json` and `Backend/src/Api/appsettings.*.json` are gitignored. Configure your local settings (`ConnectionStrings:DefaultConnection` and `Cors:AllowedOrigins`) using either:

- **Copy `Backend/src/Api/appsettings.example.json` to `Backend/src/Api/appsettings.Development.json`** (gitignored) and update your database password and CORS origins.
- **Or `dotnet user-secrets`**:
  ```bash
  cd Backend/src/Api
  dotnet user-secrets init
  dotnet user-secrets set "ConnectionStrings:DefaultConnection" "host=localhost;port=5432;database=cstt_db;username=twinhter;password=your_password;"
  dotnet user-secrets set "Cors:AllowedOrigins" "http://localhost:5173,http://127.0.0.1:5173"
  ```

Then start the API:

```bash
cd Backend/src/Api
dotnet restore
dotnet run
```

_The Backend starts on http://localhost:5058 and the Frontend on http://localhost:5173 (or your configured ports)._

_This project serves as a showcase for Education and Portfolio purpose._
