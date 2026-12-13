# sunumcp-scanner

Secret scan for machine B. Uses **gitleaks** when the binary is on `PATH`,
otherwise a builtin regex pass (PEM, GitHub tokens, AWS access keys).

```bash
cd packages/scanner
uv sync --extra dev
uv run pytest
```

The worker posts the JSON report to the API (`POST /api/v1/internal/scan-results`).
No database access from this package.
