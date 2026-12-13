# Architecture V1

## Principes

1. Machine A sert le public ; n’exécute jamais de code tiers.
2. Machine B scanne et sandboxe dans des conteneurs jetables ; pas d’accès Postgres.
3. A ↔ B uniquement via Redis + object storage.
4. Deux API : registre MCP (spec) ≠ API métier (`/api/v1`).
5. Serveurs hébergés = lecture seule, données publiques, rate limit.

## Flux

- **Chercher / installer** : Portail → API → DB → config client
- **Publier** : GitHub/CLI → API → Redis → Worker B → S3 → statut version
- **Sandbox** : Portail → API → Redis → Sandbox B → résultat

## Repos

Un monorepo `sunumcp`. Les MCP communautaires restent dans les dépôts de leurs éditeurs.
