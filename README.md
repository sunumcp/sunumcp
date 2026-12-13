# SunuMCP

**Sunu** (wolof) = *notre*. Registre communautaire de serveurs MCP africains — vérifiés, testables, installables en un clic.

> Mettre l’Afrique dans la pile de l’IA (outils, langues, confiance) pour que l’IA serve enfin les Africains.

## V1 (périmètre)

Spec fonctionnelle figée : [`docs/v1-features.md`](docs/v1-features.md) · sécurité : [`docs/security-perimeter-v1.md`](docs/security-perimeter-v1.md)

- Catalogue MCP + fiches
- Scan de sécurité + badge scanné / vérifié
- Bac à sable navigateur (machine isolée)
- Installation (copie de config Claude, Cursor, VS Code, ChatGPT)
- Publish GitHub + CLI
- Demandes communautaires
- 2 serveurs de référence lecture seule (`servers/`)
- **Hors V1 :** skills, agents, paiements, gateway OAuth, i18n / filtre langue

## Monorepo

```
sunumcp/
├── apps/
│   ├── portal/     # Next.js — portail public
│   ├── api/        # FastAPI — API métier
│   └── worker/     # scan + sandbox (machine B)
├── packages/
│   ├── cli/        # sunumcp publish
│   ├── sdk/        # aides Python FastMCP
│   └── scanner/    # règles de scan
├── servers/        # 2 refs hub (jours fériés, prière) — pas le catalogue entier
├── registry/       # config registre MCP officiel
├── infra/          # docker-compose A / B
└── docs/
```

## Démarrage rapide (dev)

### Infra locale (Postgres + Redis)

```bash
cd infra/compose
docker compose -f docker-compose.a.yml up -d postgres redis
# Postgres : localhost:15432  ·  Redis : localhost:16379
```

### API

```bash
cd apps/api
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### Portail

```bash
cd apps/portal
npm install
npm run dev
```

En dev, un seul `npm run dev` à la fois (ne pas lancer `npm run build` pendant qu’il tourne). Si **Internal Server Error** : `npm run dev:clean`.

### Serveur de référence (exemple)

```bash
cd servers/sn-jours-feries
uv sync
uv run python server.py
```

## Architecture

- **Machine A** : portail, API, Postgres, Redis, registre, serveurs de référence
- **Machine B** : workers scan + sandbox (aucun accès DB)
- Voir `docs/architecture-v1.md`

## Contribuer

[CONTRIBUTING.md](CONTRIBUTING.md) — branches `feat/` → PR squash vers `main`.  
Failles : [SECURITY.md](SECURITY.md) (pas les issues publiques).

## Licence

[MIT](LICENSE)
