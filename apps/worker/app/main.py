"""Machine B worker: Redis queues only, never Postgres."""

from __future__ import annotations

import asyncio
import json
import logging
import os

from redis.asyncio import Redis
from redis.exceptions import TimeoutError as RedisTimeout

from app.jobs import persist_sandbox, run_sandbox_job, run_scan_job

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("sunumcp.worker")

SCAN_QUEUE = "sunumcp:scan"
SANDBOX_QUEUE = "sunumcp:sandbox"


async def _handle(redis: Redis, queue: str, raw: str) -> None:
    job = json.loads(raw)
    if queue == SCAN_QUEUE:
        result = run_scan_job(job)
        log.info("scan done %s %s", job.get("server_id"), result.get("scan_summary"))
        return
    session_id = str(job.get("id") or "")
    try:
        result = await asyncio.wait_for(run_sandbox_job(job), timeout=25)
        await persist_sandbox(redis, session_id, status="ok", result=result)
        log.info("sandbox ok %s %s", session_id, job.get("tool"))
    except Exception as exc:
        log.exception("sandbox failed")
        await persist_sandbox(redis, session_id, status="error", error=str(exc))


async def loop() -> None:
    redis_url = os.getenv("REDIS_URL", "redis://127.0.0.1:16379/0")
    log.info("worker starting redis=%s", redis_url)
    redis = Redis.from_url(redis_url, decode_responses=True)
    while True:
        try:
            item = await redis.brpop([SCAN_QUEUE, SANDBOX_QUEUE], timeout=5)
        except RedisTimeout:
            continue
        if not item:
            continue
        queue, raw = item
        try:
            await _handle(redis, queue, raw)
        except Exception:
            log.exception("job failed queue=%s", queue)


def main() -> None:
    asyncio.run(loop())


if __name__ == "__main__":
    main()
