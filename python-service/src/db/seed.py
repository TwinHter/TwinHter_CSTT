"""Seed the packaged KB dataset without importing the API or LLM configuration."""

import argparse
import logging
from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.util.exc import CommandError
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import Session

from db.kb import load_kb_data

logger = logging.getLogger(__name__)


def main() -> int:
    parser = argparse.ArgumentParser(description="Insert missing KB seed records into PostgreSQL.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--validate-only", action="store_true", help="Validate files without accessing a database."
    )
    mode.add_argument(
        "--migrate", action="store_true", help="Apply pending schema migrations before seeding."
    )
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO)
    logger.setLevel(logging.INFO)

    try:
        groups = load_kb_data()
        counts = {type(rows[0]).__tablename__: len(rows) for rows in groups}
        logger.info("Validated KB dataset: %s", counts)
        if args.validate_only:
            return 0

        if args.migrate:
            config_path = Path(__file__).resolve().parents[2] / "alembic.ini"
            command.upgrade(Config(str(config_path)), "head")

        from db.db import engine

        with Session(engine) as session, session.begin():
            for rows in groups:
                model = type(rows[0])
                statement = insert(model).values([row.model_dump() for row in rows])
                session.execute(
                    statement.on_conflict_do_nothing(index_elements=["id"])
                )
        logger.info("KB seed finished; required IDs present in %s. Existing records preserved.", counts)
        return 0
    except (OSError, ValueError, RuntimeError, CommandError) as exc:
        logger.error("KB seed failed: %s", exc)
    except SQLAlchemyError as exc:
        logger.error(
            "KB seed failed (%s); no seed changes were committed. "
            "Check database connectivity, schema and permissions.",
            type(exc).__name__,
        )
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
