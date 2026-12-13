"""Scan + sandbox job handlers. No database."""

from __future__ import annotations

import json
import os
from pathlib import Path

import httpx
from sunumcp_scanner import scan_path

SCAN_ROOT = Path(os.getenv("SUNUMCP_SCAN_ROOT") or Path(__file__).resolve().parents[3])
API_URL = os.getenv("SUNUMCP_API_URL", "http://127.0.0.1:8000").rstrip("/")
WORKER_TOKEN = os.getenv("SUNUMCP_WORKER_TOKEN", "dev-worker")
SANDBOX_KEY = "sunumcp:sandbox:{id}"
SANDBOX_TTL = 300


async def persist_sandbox(redis, session_id: str, **fields: object) -> None:
    key = SANDBOX_KEY.format(id=session_id)
    raw = await redis.get(key)
    data = json.loads(raw) if raw else {"id": session_id}
    data.update(fields)
    await redis.set(key, json.dumps(data), ex=SANDBOX_TTL)


def run_scan_job(job: dict) -> dict:
    server_id = str(job["server_id"])
    rel = str(job["path"])
    root = (SCAN_ROOT / rel).resolve()
    report = scan_path(root)
    body = {"server_id": server_id, **report.to_dict(), "ok": report.ok}
    with httpx.Client(timeout=30.0) as client:
        res = client.post(
            f"{API_URL}/api/v1/internal/scan-results",
            json=body,
            headers={"X-Worker-Token": WORKER_TOKEN},
        )
        res.raise_for_status()
        return res.json()


def _coerce_args(arguments: dict) -> dict:
    out: dict = {}
    for key, val in arguments.items():
        if isinstance(val, str) and val.isdigit():
            out[key] = int(val)
        else:
            out[key] = val
    return out


async def run_sandbox_job(job: dict) -> dict:
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client

    rel = str(job["path"])
    cwd = (SCAN_ROOT / rel).resolve()
    tool = str(job["tool"])
    arguments = _coerce_args(job.get("arguments") or {})
    params = StdioServerParameters(
        command="uv",
        args=["run", "--directory", str(cwd), "python", "server.py"],
    )
    async with stdio_client(params) as (read, write), ClientSession(read, write) as session:
        await session.initialize()
        result = await session.call_tool(tool, arguments)
    texts: list[str] = []
    for block in result.content:
        text = getattr(block, "text", None)
        if isinstance(text, str):
            texts.append(text)
    parsed: object = texts[0] if len(texts) == 1 else texts
    if isinstance(parsed, str):
        try:
            parsed = json.loads(parsed)
        except json.JSONDecodeError:
            pass
    return {"content": parsed, "isError": bool(getattr(result, "isError", False))}
