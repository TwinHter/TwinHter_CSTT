from sqlmodel import Session, create_engine

from db.config import get_database_url

DATABASE_URL = get_database_url()
engine = create_engine(DATABASE_URL, echo=False, hide_parameters=True)

def get_session():
    """FastAPI database session dependency."""
    with Session(engine) as session:
        yield session
