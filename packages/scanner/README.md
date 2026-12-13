# sunumcp-scanner

Machine B scan, pinned to a Git **SHA**:

1. **Secrets** — gitleaks if present, otherwise builtin regexes
2. **SAST** — Semgrep with `sunumcp_scanner/rules/python.yml` if `semgrep` is on `PATH`
3. **Deps** — Trivy `fs` (HIGH/CRITICAL) if `trivy` is on `PATH`

Each check is `ok`, `failed`, or `skipped` (binary missing). The UI must not show skipped as a green pass.

```bash
cd packages/scanner
uv sync --extra dev
uv run pytest
```

The worker posts the JSON report to the API. No database access from this package.
