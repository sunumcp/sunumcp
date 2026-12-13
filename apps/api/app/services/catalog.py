"""Catalogue queries against Postgres."""

from __future__ import annotations

from unicodedata import normalize

from sqlalchemy import Select, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.orm import FeatureRequest, Server, ServerVersion, Tool
from app.models.schemas import (
    RequestOut,
    ScanCheckOut,
    ScanResultIn,
    ScanResultOut,
    ServerDetail,
    ServerSummary,
    ServerType,
    ToolOut,
    VerificationLevel,
    VersionStatus,
)


def _fold(text: str) -> str:
    return normalize("NFKD", text).encode("ascii", "ignore").decode("ascii").lower()


def _latest_version_query() -> Select:
    return (
        select(ServerVersion)
        .where(ServerVersion.is_latest.is_(True))
        .options(selectinload(ServerVersion.tools))
    )


async def list_servers(
    session: AsyncSession,
    *,
    q: str | None = None,
    category: str | None = None,
    country: str | None = None,
    lang: str | None = None,
    verified_only: bool = False,
) -> list[ServerSummary]:
    stmt = (
        select(Server, ServerVersion)
        .join(ServerVersion, ServerVersion.server_id == Server.id)
        .where(ServerVersion.is_latest.is_(True))
        .options(selectinload(Server.publisher), selectinload(ServerVersion.tools))
        .order_by(Server.name)
    )
    if category:
        stmt = stmt.where(Server.category == category)
    if country:
        stmt = stmt.where(func.upper(Server.country) == country.upper())
    if verified_only:
        stmt = stmt.where(ServerVersion.verification == "verified")

    rows = (await session.execute(stmt)).unique().all()
    out: list[ServerSummary] = []
    needle = _fold(q) if q else None
    for server, version in rows:
        if lang and lang.lower() not in [x.lower() for x in (server.languages or [])]:
            continue
        if needle:
            blob = " ".join(
                [
                    server.name,
                    server.description,
                    server.category,
                    *[t.name for t in version.tools],
                    *[t.description for t in version.tools],
                ]
            )
            if needle not in _fold(blob):
                continue
        out.append(_to_summary(server, version))
    return out


async def get_server(session: AsyncSession, server_id: str) -> ServerDetail | None:
    stmt = (
        select(Server, ServerVersion)
        .join(ServerVersion, ServerVersion.server_id == Server.id)
        .where(
            ServerVersion.is_latest.is_(True),
            or_(Server.id == server_id, Server.name == server_id),
        )
        .options(selectinload(Server.publisher), selectinload(ServerVersion.tools))
    )
    row = (await session.execute(stmt)).unique().first()
    if not row:
        return None
    server, version = row
    return _to_detail(server, version)


async def list_hub_scan_jobs(session: AsyncSession) -> list[tuple[str, str]]:
    rows = (await session.execute(select(Server).where(Server.hosted_by_hub.is_(True)))).scalars()
    out: list[tuple[str, str]] = []
    for server in rows:
        if server.repository:
            out.append((server.id, server.repository))
    return out


async def search_tools(session: AsyncSession, q: str) -> list[dict]:
    if not q:
        return []
    needle = _fold(q)
    stmt = (
        select(Tool, Server, ServerVersion)
        .join(ServerVersion, Tool.version_id == ServerVersion.id)
        .join(Server, Server.id == ServerVersion.server_id)
        .where(ServerVersion.is_latest.is_(True))
    )
    rows = (await session.execute(stmt)).all()
    out: list[dict] = []
    for tool, server, _version in rows:
        if needle in _fold(tool.name) or needle in _fold(tool.description):
            out.append(
                {
                    "server_id": server.id,
                    "server_name": server.name,
                    "tool": tool.name,
                    "description": tool.description,
                    "read_only": tool.read_only,
                }
            )
    return out


async def list_requests(session: AsyncSession) -> list[RequestOut]:
    rows = (
        await session.execute(select(FeatureRequest).order_by(FeatureRequest.votes.desc()))
    ).scalars()
    return [
        RequestOut(
            id=r.id,
            title=r.title,
            description=r.description,
            status=r.status,
            votes=r.votes,
        )
        for r in rows
    ]


async def apply_scan_result(session: AsyncSession, payload: ScanResultIn) -> ScanResultOut | None:
    stmt = (
        select(ServerVersion)
        .where(
            ServerVersion.server_id == payload.server_id,
            ServerVersion.is_latest.is_(True),
        )
        .limit(1)
    )
    version = (await session.execute(stmt)).scalar_one_or_none()
    if version is None:
        return None

    sha = payload.commit_sha
    n_secret = sum(1 for f in payload.findings if f.kind == "secret")
    n_sast = sum(1 for f in payload.findings if f.kind == "sast")
    n_deps = sum(1 for f in payload.findings if f.kind == "deps")
    short = (sha or "")[:7] or "unknown"
    checks = [c.model_dump() for c in payload.checks]
    version.scan_checks = checks or None
    bits = [f"{n_secret} secret(s)", f"{n_sast} SAST", f"{n_deps} deps HIGH/CRIT"]
    if payload.ok:
        version.status = VersionStatus.published.value
        version.scan_summary = f"Scan OK ({payload.engine}) sur {short} — " + ", ".join(bits) + "."
    else:
        version.status = VersionStatus.warning.value
        version.scan_summary = f"Scan ({payload.engine}) sur {short} — " + ", ".join(bits) + "."
    version.verification = VerificationLevel.scanned.value
    if sha:
        version.commit_sha = sha
    await session.commit()
    await session.refresh(version)
    return ScanResultOut(
        server_id=payload.server_id,
        verification=VerificationLevel(version.verification),
        status=VersionStatus(version.status),
        scan_summary=version.scan_summary or "",
        commit_sha=version.commit_sha,
    )


def _scan_checks_out(raw: object) -> list[ScanCheckOut]:
    if not isinstance(raw, list):
        return []
    out: list[ScanCheckOut] = []
    for item in raw:
        if not isinstance(item, dict) or not item.get("id"):
            continue
        out.append(
            ScanCheckOut(
                id=str(item["id"]),
                engine=str(item.get("engine") or ""),
                status=str(item.get("status") or "skipped"),
                finding_count=int(item.get("finding_count") or 0),
            )
        )
    return out


def _to_summary(server: Server, version: ServerVersion) -> ServerSummary:
    return ServerSummary(
        id=server.id,
        name=server.name,
        description=server.description,
        category=server.category,
        country=server.country,
        languages=list(server.languages or []),
        server_type=ServerType(server.server_type),
        verification=VerificationLevel(version.verification),
        publisher=server.publisher.name if server.publisher else server.publisher_id,
        tools_count=len(version.tools),
        hosted_by_hub=server.hosted_by_hub,
        remote_url=server.remote_url,
        license=server.license,
        updated_at=version.created_at or server.updated_at,
    )


def _to_detail(server: Server, version: ServerVersion) -> ServerDetail:
    base = _to_summary(server, version)
    return ServerDetail(
        **base.model_dump(),
        repository=server.repository,
        version=version.version,
        tools=[
            ToolOut(
                name=t.name,
                description=t.description,
                read_only=t.read_only,
                input_schema=t.input_schema or {},
            )
            for t in version.tools
        ],
        scan_summary=version.scan_summary,
        scan_checks=_scan_checks_out(version.scan_checks),
    )
