"""Redis lists: API produces, worker (machine B) consumes. No worker DB."""

from __future__ import annotations

import json
import uuid

from redis.asyncio import Redis

from app.config import get_settings

SCAN_QUEUE = "sunumcp:scan"
SANDBOX_QUEUE = "sunumcp:sandbox"
SANDBOX_KEY = "sunumcp:sandbox:{id}"
SANDBOX_TTL = 300


def _client() -> Redis:
    return Redis.from_url(get_settings().redis_url, decode_responses=True)


async def enqueue_scan(*, server_id: str, path: str) -> None:
    r = _client()
    try:
        await r.lpush(SCAN_QUEUE, json.dumps({"server_id": server_id, "path": path}))
    finally:
        await r.aclose()


async def enqueue_sandbox(*, session_id: str, payload: dict) -> None:
    r = _client()
    key = SANDBOX_KEY.format(id=session_id)
    body = {"id": session_id, "status": "queued", **payload}
    try:
        await r.set(key, json.dumps(body), ex=SANDBOX_TTL)
        await r.lpush(SANDBOX_QUEUE, json.dumps(body))
    finally:
        await r.aclose()


async def get_sandbox(session_id: str) -> dict | None:
    r = _client()
    try:
        raw = await r.get(SANDBOX_KEY.format(id=session_id))
    finally:
        await r.aclose()
    if not raw:
        return None
    data = json.loads(raw)
    return data if isinstance(data, dict) else None


def new_session_id() -> str:
    return str(uuid.uuid4())
