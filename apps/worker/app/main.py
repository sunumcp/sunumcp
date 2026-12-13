"""Worker entrypoint (stub V1).

Machine B consumes Redis jobs for:
- security scan (clone @commit → gitleaks/semgrep/trivy → MCP probe)
- sandbox tool calls (ephemeral gVisor container)

No database access from this process.
"""

from __future__ import annotations

import logging
import os
import time

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("sunumcp.worker")


def main() -> None:
    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    log.info("SunuMCP worker starting (stub) redis=%s", redis_url)
    log.info("Ready to consume queues: scan, sandbox — implementation next.")
    while True:
        time.sleep(30)
        log.info("heartbeat — waiting for jobs")


if __name__ == "__main__":
    main()
