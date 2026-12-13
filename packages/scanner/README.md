# sunumcp-scanner

Machine B scan, pinned to a Git **SHA**:

1. **Secrets** — gitleaks if present, otherwise builtin regexes
2. **SAST** — Semgrep with `sunumcp_scanner/rules/python.yml` if `semgrep` is on `PATH`

```bash
cd packages/scanner
uv sync --extra dev
uv run pytest
```

The worker posts the JSON report to the API. No database access from this package.
