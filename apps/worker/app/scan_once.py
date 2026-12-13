"""Scan a local path (or both hub refs) and POST the report to the API (no DB)."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import httpx
from sunumcp_scanner import scan_path

HUB_REFS = (
    ("sn.jours-feries", "servers/sn-jours-feries"),
    ("sn.prayer-times", "servers/sn-prayer-times"),
)


def _post(api_url: str, token: str, server_id: str, path: Path) -> int:
    report = scan_path(path)
    body = {
        "server_id": server_id,
        **report.to_dict(),
        "ok": report.ok,
    }
    url = api_url.rstrip("/") + "/api/v1/internal/scan-results"
    with httpx.Client(timeout=60.0) as client:
        res = client.post(url, json=body, headers={"X-Worker-Token": token})
    if res.status_code >= 400:
        print(res.text, file=sys.stderr)
        return 1
    print(res.json())
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Scan a server tree and report to the API")
    parser.add_argument("--path", help="Directory to scan")
    parser.add_argument("--server-id", help="Catalogue id, e.g. sn.jours-feries")
    parser.add_argument(
        "--all-refs",
        action="store_true",
        help="Scan both hub reference servers (jours-feries, prayer-times)",
    )
    parser.add_argument(
        "--repo-root",
        default="",
        help="Monorepo root (default: inferred from this file)",
    )
    parser.add_argument(
        "--api-url",
        default=os.getenv("SUNUMCP_API_URL", "http://127.0.0.1:8000"),
    )
    parser.add_argument(
        "--token",
        default=os.getenv("SUNUMCP_WORKER_TOKEN", "dev-worker"),
    )
    args = parser.parse_args(argv)

    if args.all_refs:
        root = Path(args.repo_root).resolve() if args.repo_root else Path(__file__).resolve().parents[3]
        code = 0
        for server_id, rel in HUB_REFS:
            code |= _post(args.api_url, args.token, server_id, root / rel)
        return code

    if not args.path or not args.server_id:
        parser.error("provide --path and --server-id, or --all-refs")
    return _post(args.api_url, args.token, args.server_id, Path(args.path))


if __name__ == "__main__":
    raise SystemExit(main())
