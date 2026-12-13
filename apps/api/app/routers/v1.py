from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db import get_db
from app.models.schemas import (
    ClientOut,
    HealthOut,
    InstallConfig,
    RequestOut,
    SearchResponse,
    ServerDetail,
)
from app.services import catalog, install

router = APIRouter(prefix="/api/v1")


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
        "message": "Publication GitHub OAuth + file Redis — à brancher (worker machine B).",
    }


@router.post("/sandbox/sessions", status_code=202)
async def sandbox_session() -> dict:
    return {
        "id": "sbx-placeholder",
        "status": "queued",
        "message": "Sandbox réservée machine B — stub V1.",
    }
