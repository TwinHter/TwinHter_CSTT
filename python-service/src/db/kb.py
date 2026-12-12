import json
import re
from pathlib import Path
from typing import TypeVar

from sqlmodel import SQLModel

from db.models import SolverProblem, SolverState, SolverStep, SyntaxKb

DATA_DIR = Path(__file__).resolve().parent / "data"
T = TypeVar("T", bound=SQLModel)


def _parse_records(model: type[T], data: object) -> list[T]:
    if not isinstance(data, list) or not data:
        raise ValueError(f"{model.__tablename__} must be a non-empty list")
    records = []
    for index, item in enumerate(data):
        if not isinstance(item, dict) or item.keys() != model.model_fields.keys():
            raise ValueError(
                f"{model.__tablename__}[{index}] has missing or unknown fields"
            )
        records.append(model.model_validate(item, strict=True))
    return records


def validate_kb(
    syntax_rules: list[SyntaxKb],
    states: list[SolverState],
    steps: list[SolverStep],
    problems: list[SolverProblem],
) -> None:
    for model, records in (
        (SyntaxKb, syntax_rules),
        (SolverState, states),
        (SolverStep, steps),
        (SolverProblem, problems),
    ):
        if not records:
            raise ValueError(f"Required KB table is empty: {model.__tablename__}")
        ids = set()
        for record in records:
            model.model_validate(record.model_dump(), strict=True)
            if not record.id.strip() or record.id in ids:
                raise ValueError(f"Blank or duplicate ID in {model.__tablename__}")
            ids.add(record.id)
            for name, field in model.model_fields.items():
                value = getattr(record, name)
                if field.is_required() and isinstance(value, str) and not value.strip():
                    raise ValueError(f"{model.__tablename__} {record.id}: blank {name}")

    for rule in syntax_rules:
        try:
            rule.compiled_pattern = re.compile(rule.pattern, re.IGNORECASE)
        except re.error as exc:
            raise ValueError(f"Invalid regex in syntax rule {rule.id}: {exc}") from exc

    state_ids = {state.id for state in states}
    for step in steps:
        missing = (set(step.preconditions) | set(step.effects)) - state_ids
        if missing:
            raise ValueError(f"Step {step.id} references unknown states: {sorted(missing)}")
    for problem in problems:
        missing = (set(problem.initial_states) | {problem.goal}) - state_ids
        if missing:
            raise ValueError(
                f"Problem {problem.id} references unknown states: {sorted(missing)}"
            )


def load_kb_data() -> tuple[
    list[SyntaxKb], list[SolverState], list[SolverStep], list[SolverProblem]
]:
    with (DATA_DIR / "syntax_kb.json").open(encoding="utf-8") as source:
        syntax = json.load(source)
    with (DATA_DIR / "solver_kb.json").open(encoding="utf-8") as source:
        solver = json.load(source)
    if not isinstance(solver, dict) or solver.keys() != {"states", "steps", "PROBLEMS"}:
        raise ValueError("solver_kb.json must contain states, steps and PROBLEMS")
    records = (
        _parse_records(SyntaxKb, syntax),
        _parse_records(SolverState, solver["states"]),
        _parse_records(SolverStep, solver["steps"]),
        _parse_records(SolverProblem, solver["PROBLEMS"]),
    )
    validate_kb(*records)
    return records
