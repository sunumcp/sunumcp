# Hub reference servers

Two **read-only** MCPs shipped with the hub for the V1 demo (F83).
They are **not** the whole catalogue: other listings are seed metadata only.
Community servers will live in their own repos later.

| Directory | Role | Local port |
|-----------|------|------------|
| `sn-jours-feries` | Senegal public holidays | 8101 |
| `sn-prayer-times` | Senegal prayer times | 8102 |

```bash
cd servers/sn-jours-feries && uv sync && uv run python server.py
```

The portal does not import these folders; it reads the API / Postgres.
These processes exist so you can **try a real MCP** (Cursor, sandbox later).
