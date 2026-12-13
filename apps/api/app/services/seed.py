"""Idempotent seed of V1 reference catalogue."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.orm import FeatureRequest, Publisher, Server, ServerVersion, Tool

PUBLISHERS = [
    {"id": "hub", "name": "SunuMCP", "kind": "hub", "github_login": "sunumcp", "verified": True},
    {
        "id": "community",
        "name": "Communauté",
        "kind": "org",
        "github_login": None,
        "verified": False,
    },
]

SERVERS = [
    {
        "id": "sn.jours-feries",
        "name": "sn-jours-feries",
        "description": "Jours fériés officiels du Sénégal (calendrier civil).",
        "category": "calendrier",
        "country": "SN",
        "languages": ["fr", "wo"],
        "server_type": "code",
        "license": "MIT",
        "repository": "servers/sn-jours-feries",
        "hosted_by_hub": True,
        "remote_url": "http://localhost:8101/mcp",
        "publisher_id": "hub",
        "version": "0.1.0",
        "verification": "scanned",
        "scan_summary": "Seed hub — lecture seule, aucune dépendance réseau.",
        "tools": [
            {
                "name": "list_holidays",
                "description": "Liste les jours fériés pour une année donnée.",
                "read_only": True,
                "input_schema": {
                    "type": "object",
                    "properties": {"year": {"type": "integer"}},
                    "required": ["year"],
                },
            },
            {
                "name": "is_holiday",
                "description": "Indique si une date (YYYY-MM-DD) est un jour férié au Sénégal.",
                "read_only": True,
                "input_schema": {
                    "type": "object",
                    "properties": {"date": {"type": "string"}},
                    "required": ["date"],
                },
            },
        ],
    },
    {
        "id": "sn.prayer-times",
        "name": "sn-prayer-times",
        "description": "Horaires de prière (méthode Muslim World League) pour villes du Sénégal.",
        "category": "religion",
        "country": "SN",
        "languages": ["fr", "wo", "ar"],
        "server_type": "code",
        "license": "MIT",
        "repository": "servers/sn-prayer-times",
        "hosted_by_hub": True,
        "remote_url": "http://localhost:8102/mcp",
        "publisher_id": "hub",
        "version": "0.1.0",
        "verification": "scanned",
        "scan_summary": "Seed hub — calcule via Aladhan ou tables locales.",
        "tools": [
            {
                "name": "get_prayer_times",
                "description": "Horaires du jour pour une ville sénégalaise (ex. Dakar, Touba).",
                "read_only": True,
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "city": {"type": "string"},
                        "date": {"type": "string"},
                    },
                    "required": ["city"],
                },
            },
            {
                "name": "next_prayer",
                "description": "Prochaine prière pour une ville donnée.",
                "read_only": True,
                "input_schema": {
                    "type": "object",
                    "properties": {"city": {"type": "string"}},
                    "required": ["city"],
                },
            },
        ],
    },
    {
        "id": "sn.demarches",
        "name": "sn-demarches",
        "description": "Fiches de démarches administratives au Sénégal (pièces, coûts, délais, sources).",
        "category": "administration",
        "country": "SN",
        "languages": ["fr", "wo"],
        "server_type": "code",
        "license": "MIT",
        "repository": None,
        "hosted_by_hub": False,
        "remote_url": None,
        "publisher_id": "community",
        "version": "0.1.0",
        "verification": "verified",
        "scan_summary": "Données éditoriales — réponses limitées aux fiches vérifiées.",
        "tools": [
            {
                "name": "search_procedures",
                "description": "Cherche une démarche par mots-clés.",
                "read_only": True,
                "input_schema": {},
            },
            {
                "name": "get_required_documents",
                "description": "Pièces à fournir pour une procédure.",
                "read_only": True,
                "input_schema": {},
            },
            {
                "name": "get_procedure",
                "description": "Détail complet d'une fiche démarche (sources citées).",
                "read_only": True,
                "input_schema": {},
            },
        ],
    },
    {
        "id": "sn.officines",
        "name": "sn-officines",
        "description": "Registre des officines de pharmacie (données publiques ARP).",
        "category": "sante",
        "country": "SN",
        "languages": ["fr"],
        "server_type": "code",
        "license": "MIT",
        "repository": None,
        "hosted_by_hub": False,
        "remote_url": None,
        "publisher_id": "community",
        "version": "0.1.0",
        "verification": "scanned",
        "scan_summary": "Miroir lecture seule du registre public — pas les gardes.",
        "tools": [
            {
                "name": "search_pharmacies",
                "description": "Cherche une officine par commune, quartier ou nom.",
                "read_only": True,
                "input_schema": {},
            },
            {
                "name": "list_by_commune",
                "description": "Liste les officines d'une commune.",
                "read_only": True,
                "input_schema": {},
            },
        ],
    },
]

REQUESTS = [
    {
        "id": "req-pharmacies-garde",
        "title": "sn-pharmacies-garde",
        "description": "Pharmacie de garde la plus proche (partenariat source officielle).",
        "status": "open",
        "votes": 42,
    },
    {
        "id": "req-ter",
        "title": "sn-ter",
        "description": "Horaires et tarifs TER Dakar–Diamniadio.",
        "status": "open",
        "votes": 28,
    },
    {
        "id": "req-meteo",
        "title": "sn-meteo",
        "description": "Météo Sénégal (poussière, marées) via API partenaire.",
        "status": "open",
        "votes": 19,
    },
]


async def seed_if_empty(session: AsyncSession) -> dict:
    existing = await session.scalar(select(Server.id).limit(1))
    if existing:
        return {"seeded": False, "reason": "already_populated"}

    for p in PUBLISHERS:
        session.add(Publisher(**p))
    await session.flush()

    for item in SERVERS:
        raw = dict(item)
        tools = raw.pop("tools")
        version = raw.pop("version")
        verification = raw.pop("verification")
        scan_summary = raw.pop("scan_summary")
        server = Server(**raw)
        session.add(server)
        await session.flush()
        ver = ServerVersion(
            server_id=server.id,
            version=version,
            status="published",
            verification=verification,
            scan_summary=scan_summary,
            is_latest=True,
            commit_sha="seed",
        )
        session.add(ver)
        await session.flush()
        for t in tools:
            session.add(Tool(version_id=ver.id, **t))

    for r in REQUESTS:
        session.add(FeatureRequest(**r))

    await session.commit()
    return {"seeded": True, "servers": len(SERVERS), "requests": len(REQUESTS)}
