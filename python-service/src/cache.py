import logging
from typing import List
from sqlmodel import select
from sqlalchemy.orm import Session 
from db.models import SyntaxKb, SolverState, SolverStep, SolverProblem 
from db.kb import validate_kb

logger = logging.getLogger(__name__)

class KbCache:
    _syntax_rules: List[SyntaxKb] = []
    _solver_states: List[SolverState] = []
    _solver_steps: List[SolverStep] = []
    _solver_problems: List[SolverProblem] = []
    _initialized: bool = False

    @classmethod
    def initialize(cls, db: Session):
        cls.reset()
        try:
            logger.info("Initializing KB Cache...")

            syntax_rules = db.execute(select(SyntaxKb)).scalars().all()
            states = db.execute(select(SolverState)).scalars().all()
            steps = db.execute(select(SolverStep)).scalars().all()
            problems = db.execute(select(SolverProblem)).scalars().all()
            validate_kb(syntax_rules, states, steps, problems)

            cls._syntax_rules = syntax_rules
            cls._solver_states = states
            cls._solver_steps = steps
            cls._solver_problems = problems
            cls._initialized = True
            logger.info("KB Cache initialized successfully")

        except Exception as e:
            logger.exception(f"Failed to initialize KB Cache: {e}")
            raise

    @classmethod
    def reset(cls):
        cls._initialized = False
        cls._syntax_rules = []
        cls._solver_states = []
        cls._solver_steps = []
        cls._solver_problems = []

    @classmethod
    def is_ready(cls) -> bool:
        return cls._initialized and all((
            cls._syntax_rules, cls._solver_states, cls._solver_steps, cls._solver_problems
        ))

    @classmethod
    def get_syntax_rules(cls) -> List[SyntaxKb]:
        if not cls._initialized:
            raise RuntimeError("KbCache not initialized")
        return tuple(cls._syntax_rules)

    @classmethod
    def get_solver_states(cls) -> List[SolverState]:
        if not cls._initialized:
            raise RuntimeError("KbCache not initialized")
        return tuple(cls._solver_states)

    @classmethod
    def get_solver_steps(cls) -> List[SolverStep]:
        if not cls._initialized:
            raise RuntimeError("KbCache not initialized")
        return tuple(cls._solver_steps)

    @classmethod
    def get_solver_problems(cls) -> List[SolverProblem]:
        if not cls._initialized:
            raise RuntimeError("KbCache not initialized")
        return tuple(cls._solver_problems)
