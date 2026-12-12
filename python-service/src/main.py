import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from db.db import engine
from routes import router as ai_router
from sqlalchemy.orm import sessionmaker
from cache import KbCache

logging.basicConfig(
    level=logging.INFO, 
    format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Server is starting up...")
    session_factory = sessionmaker(
        engine, expire_on_commit=False
    )
    
    try:
        with session_factory() as session:
            KbCache.initialize(session)
        logger.info("✅ KB Cache initialized successfully.")
        yield
    finally:
        KbCache.reset()
        logger.info("🛑 Server is shutting down...")

app = FastAPI(
    title="CSTT Solver API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router, prefix="/api", tags=["Solver"])

# Health Check
@app.get("/")
async def root():
    return {
        "status": "OK", 
        "service": "CSTT Solver API"
    }

# Liveness endpoint.
@app.get("/health")
async def health():
    return {"status": "ok"}


# Readiness endpoint used by Docker deployment health checks.
@app.get("/ready")
async def ready():
    if not KbCache.is_ready():
        raise HTTPException(status_code=503, detail="Knowledge base is not ready")
    return {"status": "ready"}
