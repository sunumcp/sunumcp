# Serveurs de référence (hub)

Deux MCP **lecture seule**, maintenus avec le hub pour la démo V1 (F83).
Ce ne sont **pas** tous les serveurs du catalogue : les autres fiches sont du seed
sans code ici, et les serveurs communautaires auront leurs propres repos plus tard.

| Dossier | Rôle | Port local |
|---------|------|------------|
| `sn-jours-feries` | Jours fériés SN | 8101 |
| `sn-prayer-times` | Horaires de prière SN | 8102 |

```bash
cd servers/sn-jours-feries && uv sync && uv run python server.py
```

Le portail n’importe pas ces dossiers : il lit l’API / Postgres.
Ces processus servent à **essayer un vrai MCP** (Cursor, sandbox plus tard).
