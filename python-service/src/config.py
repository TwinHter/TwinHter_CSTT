from pathlib import Path

from db.config import get_database_url, require_env

BASE_DIR = Path(__file__).resolve().parents[1]
PROMPT_DIR = BASE_DIR / "prompts"


class Settings:
    def __init__(self):
        self.app_env = require_env("APP_ENV")
        self.database_url = get_database_url()
        self.llm_api_key = require_env("LLM_API_KEY")
        self.llm_base_url = require_env("LLM_BASE_URL")
        self.llm_model = require_env("LLM_MODEL")

        cors_origins_raw = require_env("CORS_ALLOWED_ORIGINS")
        self.cors_allowed_origins: list[str] = [
            origin.strip() for origin in cors_origins_raw.split(",") if origin.strip()
        ]
        if not self.cors_allowed_origins:
            raise RuntimeError("Missing required environment variable: CORS_ALLOWED_ORIGINS")

        self.syntax_check_prompt = self._load_prompt("syntax_check.txt")
        self.task_solver_prompt = self._load_prompt("task_solver.txt")

    def _load_prompt(self, filename: str) -> str:
        path = PROMPT_DIR / filename
        if not path.exists():
            raise RuntimeError(f"Prompt file not found: {path}")
        return path.read_text(encoding="utf-8")


settings = Settings()
