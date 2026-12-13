import logging
from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine, pool
from sqlmodel import SQLModel

from db import models  # Register Python-owned tables with SQLModel.metadata.
from db.config import get_database_url

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name, disable_existing_loggers=False)

target_metadata = SQLModel.metadata
logger = logging.getLogger("alembic.env")


def run_migrations_offline() -> None:
    """Generate PostgreSQL SQL without database access or credentials."""
    context.configure(
        dialect_name="postgresql",
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    completed = []

    def record_step(*, step, **kwargs) -> None:
        # Record steps now; report success only after the transaction completes.
        if not step.is_stamp:
            completed.append((step.is_upgrade, step.up_revision_id))

    engine = create_engine(
        get_database_url(), poolclass=pool.NullPool, hide_parameters=True
    )
    try:
        with engine.connect() as connection:
            context.configure(
                connection=connection,
                target_metadata=target_metadata,
                compare_type=True,
                on_version_apply=record_step,
            )
            with context.begin_transaction():
                context.run_migrations()
            heads = context.get_context().get_current_heads()
            for is_upgrade, revision in completed:
                logger.info("Migration %s: %s", "applied" if is_upgrade else "reverted", revision)
            applied = sum(is_upgrade for is_upgrade, _ in completed)
            reverted = len(completed) - applied
            if not completed:
                logger.info("No migrations needed; database is already at the target revision.")
            logger.info(
                "Migration completed: %d applied, %d reverted. Current revision: %s",
                applied, reverted, ", ".join(sorted(heads)) or "base",
            )
    finally:
        engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
