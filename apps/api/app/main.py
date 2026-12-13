from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from redis.exceptions import RedisError
from sqlalchemy import text

from app.config import get_settings
from app.db import Base, SessionLocal, engine
from app.models import orm as _orm  # noqa: F401
from app.routers import v1
from app.services import catalog, queue
from app.services.seed import seed_if_empty

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Dev bootstrap: create tables then seed if empty.
    # Production: prefer `alembic upgrade head` then seed once.
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await conn.execute(text("ALTER TABLE versions ADD COLUMN IF NOT EXISTS scan_checks JSONB"))
    async with SessionLocal() as session:
        result = await seed_if_empty(session)
        print(f"[sunumcp] seed: {result}")
        try:
            jobs = await catalog.list_hub_scan_jobs(session)
            for server_id, path in jobs:
                await queue.enqueue_scan(server_id=server_id, path=path)
            print(f"[sunumcp] queued {len(jobs)} hub scan job(s)")
        except (OSError, RedisError) as exc:
            print(f"[sunumcp] scan queue skipped: {exc}")
    yield
    await engine.dispose()


app = FastAPI(
    title=settings.api_title,
    version=settings.api_version,
    description="API métier SunuMCP — catalogue MCP africain.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(v1.router)


@app.get("/")
async def root() -> dict:
    return {
        "name": "SunuMCP API",
        "docs": "/docs",
        "health": "/api/v1/health",
        "search": "/api/v1/search",
    }
