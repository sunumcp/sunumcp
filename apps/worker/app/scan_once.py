"""Run a secret scan on a local path and POST the report to the API (no DB)."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import httpx
from sunumcp_scanner import scan_path


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Scan a server tree and report to the API")
    parser.add_argument("--path", required=True, help="Directory to scan")
    parser.add_argument("--server-id", required=True, help="Catalogue id, e.g. sn.jours-feries")
    parser.add_argument(
        "--api-url",
        default=os.getenv("SUNUMCP_API_URL", "http://127.0.0.1:8000"),
    )
    parser.add_argument(
        "--token",
        default=os.getenv("SUNUMCP_WORKER_TOKEN", "dev-worker"),
    )
    args = parser.parse_args(argv)

    root = Path(args.path)
    report = scan_path(root)
    body = {
        "server_id": args.server_id,
        **report.to_dict(),
        "ok": report.ok,
    }
    url = args.api_url.rstrip("/") + "/api/v1/internal/scan-results"
    with httpx.Client(timeout=30.0) as client:
        res = client.post(url, json=body, headers={"X-Worker-Token": args.token})
    if res.status_code >= 400:
        print(res.text, file=sys.stderr)
        return 1
    print(res.json())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
