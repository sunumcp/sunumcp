# SunuMCP

**Sunu** (Wolof) = *ours*. A community registry of African MCP servers — scanned, tryable, installable.

> Put Africa on the AI stack (tools, languages, trust) so AI actually serves Africans.

The **product UI is French**. This repo (README, contributing, issues) is **English**.

## V1 scope

Feature spec: [`docs/v1-features.md`](docs/v1-features.md) · security: [`docs/security-perimeter-v1.md`](docs/security-perimeter-v1.md)

- MCP catalogue + server pages
- Security scan + scanned / verified badges
- Browser sandbox (isolated machine)
- Install (copy config for Claude, Cursor, VS Code, ChatGPT)
- GitHub publish + CLI
- Community requests
- 2 read-only reference servers (`servers/`)
- **Out of V1:** skills, agents, payments, OAuth gateway, i18n / language filter

## Monorepo

```
sunumcp/
├── apps/
│   ├── portal/     # Next.js — public site
│   ├── api/        # FastAPI — product API
│   └── worker/     # scan + sandbox (machine B)
├── packages/
│   ├── cli/        # sunumcp publish
│   ├── sdk/        # FastMCP helpers
│   └── scanner/    # scan rules
├── servers/        # 2 hub refs (holidays, prayer times) — not the whole catalogue
├── registry/       # official MCP registry config
├── infra/          # docker-compose A / B
└── docs/
```

## Quick start (dev)

### Local infra (Postgres + Redis)

```bash
cd infra/compose
docker compose -f docker-compose.a.yml up -d postgres redis
# Postgres: localhost:15432  ·  Redis: localhost:16379
```

### API

```bash
cd apps/api
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### Portal

```bash
cd apps/portal
npm install
npm run dev
```

Run a single `npm run dev` (do not `npm run build` while it is running). If you get an **Internal Server Error**: `npm run dev:clean`.

### Reference server (example)

```bash
cd servers/sn-jours-feries
uv sync
uv run python server.py
```

### Secret scan (writes the badge on the server page)

API must be running (Postgres + seed). From the repo root:

```bash
cd apps/worker
uv sync
uv run python -m app.scan_once \
  --path ../../servers/sn-jours-feries \
  --server-id sn.jours-feries
```

Uses gitleaks if installed, otherwise a builtin regex engine. The worker has **no** DB access; it posts to `/api/v1/internal/scan-results`.

## Architecture

- **Machine A:** portal, API, Postgres, Redis, registry, reference servers
- **Machine B:** scan + sandbox workers (no DB access)
- See `docs/architecture-v1.md`

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) — `feat/` branches, squash PRs into `main`.  
[Code of conduct](CODE_OF_CONDUCT.md) · [Accessibility](ACCESSIBILITY.md)  
Vulnerabilities: [SECURITY.md](SECURITY.md) (not public issues).

## License

[MIT](LICENSE)
