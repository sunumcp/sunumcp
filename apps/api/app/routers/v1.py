from fastapi import APIRouter, Depends, Header, HTTPException, Query
from redis.exceptions import RedisError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db import get_db
from app.models.schemas import (
    ClientOut,
    HealthOut,
    InstallConfig,
    RequestOut,
    SandboxSessionOut,
    SandboxStartIn,
    ScanQueuedOut,
    ScanResultIn,
    ScanResultOut,
    SearchResponse,
    ServerDetail,
)
from app.services import catalog, install, queue

router = APIRouter(prefix="/api/v1")


def require_worker(x_worker_token: str | None = Header(default=None, alias="X-Worker-Token")) -> None:
    expected = get_settings().worker_token
    if not expected or x_worker_token != expected:
        raise HTTPException(status_code=401, detail="Invalid worker token")


@router.get("/health", response_model=HealthOut)
async def health() -> HealthOut:
    settings = get_settings()
    return HealthOut(status="ok", version=settings.api_version, env=settings.env)


@router.get("/search", response_model=SearchResponse)
async def search(
    q: str = Query(""),
    category: str | None = None,
    country: str | None = None,
    lang: str | None = None,
    verified: bool = False,
    db: AsyncSession = Depends(get_db),
) -> SearchResponse:
    servers = await catalog.list_servers(
        db,
        q=q or None,
        category=category,
        country=country,
        lang=lang,
        verified_only=verified,
    )
    tools = await catalog.search_tools(db, q) if q else []
    return SearchResponse(query=q, total=len(servers), servers=servers, tools=tools)


@router.get("/servers/{server_id}", response_model=ServerDetail)
async def get_server(server_id: str, db: AsyncSession = Depends(get_db)) -> ServerDetail:
    server = await catalog.get_server(db, server_id)
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    return server


@router.get("/servers/{server_id}/install", response_model=InstallConfig)
async def install_server(
    server_id: str,
    client: str = Query("cursor", description="claude-desktop | cursor | vscode | chatgpt"),
    db: AsyncSession = Depends(get_db),
) -> InstallConfig:
    server = await catalog.get_server(db, server_id)
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    return install.build_install(server, client)


@router.get("/tools")
async def tools(q: str = Query(""), db: AsyncSession = Depends(get_db)) -> dict:
    return {"query": q, "tools": await catalog.search_tools(db, q) if q else []}


@router.get("/clients", response_model=list[ClientOut])
async def clients() -> list[ClientOut]:
    return [ClientOut(**c) for c in install.CLIENTS]


@router.get("/requests", response_model=list[RequestOut])
async def requests(db: AsyncSession = Depends(get_db)) -> list[RequestOut]:
    return await catalog.list_requests(db)


@router.post("/submissions", status_code=202)
async def create_submission() -> dict:
    return {
        "id": "sub-placeholder",
        "status": "pending",
        "message": "GitHub OAuth publish — not wired yet. Hub refs enqueue via POST /scans.",
    }


@router.post("/scans", response_model=ScanQueuedOut, status_code=202)
async def enqueue_scan(server_id: str, db: AsyncSession = Depends(get_db)) -> ScanQueuedOut:
    detail = await catalog.get_server(db, server_id)
    if not detail or not detail.repository:
        raise HTTPException(status_code=404, detail="Server not found")
    if not detail.hosted_by_hub:
        raise HTTPException(status_code=422, detail="V1 scan queue is limited to hub-hosted servers")
    try:
        await queue.enqueue_scan(server_id=detail.id, path=detail.repository)
    except (OSError, RedisError) as exc:
        raise HTTPException(status_code=503, detail=f"Redis unavailable: {exc}") from exc
    return ScanQueuedOut(server_id=detail.id)


@router.post("/sandbox/sessions", response_model=SandboxSessionOut, status_code=202)
async def sandbox_session(
    payload: SandboxStartIn,
    db: AsyncSession = Depends(get_db),
) -> SandboxSessionOut:
    detail = await catalog.get_server(db, payload.server_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Server not found")
    if not detail.hosted_by_hub or not detail.repository:
        raise HTTPException(
            status_code=422,
            detail="V1 sandbox is limited to hub-hosted servers",
        )
    tool = next((t for t in detail.tools if t.name == payload.tool), None)
    if tool is None:
        raise HTTPException(status_code=404, detail="Unknown tool")
    if not tool.read_only:
        raise HTTPException(status_code=403, detail="Only read-only tools in V1 sandbox")
    session_id = queue.new_session_id()
    try:
        await queue.enqueue_sandbox(
            session_id=session_id,
            payload={
                "server_id": detail.id,
                "path": detail.repository,
                "tool": payload.tool,
                "arguments": payload.arguments,
            },
        )
    except (OSError, RedisError) as exc:
        raise HTTPException(status_code=503, detail=f"Redis unavailable: {exc}") from exc
    return SandboxSessionOut(id=session_id, status="queued", tool=payload.tool)


@router.get("/sandbox/sessions/{session_id}", response_model=SandboxSessionOut)
async def sandbox_status(session_id: str) -> SandboxSessionOut:
    data = await queue.get_sandbox(session_id)
    if not data:
        raise HTTPException(status_code=404, detail="Session not found")
    return SandboxSessionOut(
        id=str(data.get("id") or session_id),
        status=str(data.get("status") or "queued"),
        tool=data.get("tool") if isinstance(data.get("tool"), str) else None,
        result=data.get("result"),
        error=data.get("error") if isinstance(data.get("error"), str) else None,
    )


@router.post("/internal/scan-results", response_model=ScanResultOut)
async def ingest_scan_result(
    payload: ScanResultIn,
    db: AsyncSession = Depends(get_db),
    _: None = Depends(require_worker),
) -> ScanResultOut:
    result = await catalog.apply_scan_result(db, payload)
    if result is None:
        raise HTTPException(status_code=404, detail="Server version not found")
    return result
