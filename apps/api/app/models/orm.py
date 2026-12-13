from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import JSON

from app.db import Base

JsonType = JSON().with_variant(JSONB(), "postgresql")


class Publisher(Base):
    __tablename__ = "publishers"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    kind: Mapped[str] = mapped_column(String(32), default="community")  # person|org|hub
    github_login: Mapped[str | None] = mapped_column(String(100))
    verified: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    servers: Mapped[list[Server]] = relationship(back_populates="publisher")


class Server(Base):
    __tablename__ = "servers"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)  # reverse-dns e.g. sn.jours-feries
    name: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    country: Mapped[str] = mapped_column(String(8), default="SN", index=True)
    languages: Mapped[list] = mapped_column(JsonType, default=list)
    server_type: Mapped[str] = mapped_column(String(32), default="code")  # code|connector
    license: Mapped[str | None] = mapped_column(String(64))
    repository: Mapped[str | None] = mapped_column(String(500))
    hosted_by_hub: Mapped[bool] = mapped_column(Boolean, default=False)
    remote_url: Mapped[str | None] = mapped_column(String(500))
    publisher_id: Mapped[str] = mapped_column(ForeignKey("publishers.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    publisher: Mapped[Publisher] = relationship(back_populates="servers")
    versions: Mapped[list[ServerVersion]] = relationship(
        back_populates="server", cascade="all, delete-orphan"
    )


class ServerVersion(Base):
    __tablename__ = "versions"
    __table_args__ = (UniqueConstraint("server_id", "version", name="uq_server_version"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    server_id: Mapped[str] = mapped_column(ForeignKey("servers.id"), nullable=False, index=True)
    version: Mapped[str] = mapped_column(String(32), nullable=False)
    commit_sha: Mapped[str | None] = mapped_column(String(64))
    status: Mapped[str] = mapped_column(String(32), default="published")  # pending|published|warning|refused
    verification: Mapped[str] = mapped_column(String(32), default="scanned")  # none|scanned|verified
    scan_summary: Mapped[str | None] = mapped_column(Text)
    scan_checks: Mapped[list | None] = mapped_column(JsonType, default=None)
    is_latest: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    server: Mapped[Server] = relationship(back_populates="versions")
    tools: Mapped[list[Tool]] = relationship(back_populates="version", cascade="all, delete-orphan")


class Tool(Base):
    __tablename__ = "tools"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    version_id: Mapped[int] = mapped_column(ForeignKey("versions.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    read_only: Mapped[bool] = mapped_column(Boolean, default=True)
    input_schema: Mapped[dict] = mapped_column(JsonType, default=dict)

    version: Mapped[ServerVersion] = relationship(back_populates="tools")


class FeatureRequest(Base):
    __tablename__ = "requests"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="open")
    votes: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
