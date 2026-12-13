import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL

load_dotenv(Path(__file__).resolve().parents[2] / ".env", override=False)


def require_env(key: str) -> str:
    value = os.getenv(key)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {key}")
    return value


def get_database_url() -> URL:
    db_host = require_env("DB_HOST")
    db_sslmode = os.getenv("DB_SSLMODE", "").strip()
    query: dict[str, str] = {}

    if db_host.startswith("/"):
        query["host"] = db_host
        return URL.create(
            "postgresql+psycopg2",
            username=require_env("DB_USER"),
            password=require_env("DB_PASSWORD"),
            database=require_env("DB_NAME"),
            query=query,
        )

    if db_sslmode:
        query["sslmode"] = db_sslmode

    return URL.create(
        "postgresql+psycopg2",
        username=require_env("DB_USER"),
        password=require_env("DB_PASSWORD"),
        host=db_host,
        port=int(os.getenv("DB_PORT", "5432")),
        database=require_env("DB_NAME"),
        query=query or None,
    )
