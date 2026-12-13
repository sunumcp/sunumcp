# SunuMCP API

API métier FastAPI (`/api/v1`) — catalogue en **Postgres**.

## Prérequis

```bash
# depuis infra/compose — ports hôtes 15432 (PG) et 16379 (Redis)
docker compose -f docker-compose.a.yml up -d postgres redis
```

Copier `apps/api/.env` (déjà fourni en local) ou exporter :

```bash
export DATABASE_URL=postgresql+asyncpg://sunumcp:sunumcp@127.0.0.1:15432/sunumcp
```

## Lancer

```bash
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

Au démarrage : `create_all` + seed idempotent si la table `servers` est vide.

Migrations (prod) :

```bash
uv run alembic upgrade head
```

Docs : http://localhost:8000/docs
