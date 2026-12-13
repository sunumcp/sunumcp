# SunuMCP API

FastAPI product API (`/api/v1`) — catalogue in **Postgres**.

## Prerequisites

```bash
# from infra/compose — host ports 15432 (PG) and 16379 (Redis)
docker compose -f docker-compose.a.yml up -d postgres redis
```

Copy `apps/api/.env` (local only) or export:

```bash
export DATABASE_URL=postgresql+asyncpg://sunumcp:sunumcp@127.0.0.1:15432/sunumcp
```

## Run

```bash
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

On startup: `create_all` + idempotent seed if `servers` is empty.

Prod migrations:

```bash
uv run alembic upgrade head
```

Docs: http://localhost:8000/docs
