from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class ServerType(str, Enum):
    code = "code"
    connector = "connector"


class VersionStatus(str, Enum):
    pending = "pending"
    published = "published"
    warning = "warning"
    refused = "refused"


class VerificationLevel(str, Enum):
    none = "none"
    scanned = "scanned"
    verified = "verified"


class ToolOut(BaseModel):
    name: str
    description: str
    read_only: bool = True
    input_schema: dict = Field(default_factory=dict)


class ServerSummary(BaseModel):
    id: str
    name: str
    description: str
    category: str
    country: str
    languages: list[str]
    server_type: ServerType
    verification: VerificationLevel
    publisher: str
    tools_count: int = 0
    hosted_by_hub: bool = False
    remote_url: str | None = None
    license: str | None = None
    updated_at: datetime | None = None


class ScanCheckOut(BaseModel):
    id: str
    engine: str
    status: str
    finding_count: int = 0


class ServerDetail(ServerSummary):
    repository: str | None = None
    version: str | None = None
    tools: list[ToolOut] = Field(default_factory=list)
    scan_summary: str | None = None
    scan_checks: list[ScanCheckOut] = Field(default_factory=list)


class SearchResponse(BaseModel):
    query: str
    total: int
    servers: list[ServerSummary]
    tools: list[dict] = Field(default_factory=list)


class InstallConfig(BaseModel):
    client: str
    server_id: str
    config: dict
    hint: str


class ClientOut(BaseModel):
    id: str
    name: str
    transports: list[str]


class RequestOut(BaseModel):
    id: str
    title: str
    description: str
    status: str
    votes: int


class HealthOut(BaseModel):
    status: str
    version: str
    env: str


class ScanFindingIn(BaseModel):
    rule: str
    path: str
    line: int = 0
    kind: str = "secret"


class ScanCheckIn(BaseModel):
    id: str
    engine: str
    status: str
    finding_count: int = 0


class ScanResultIn(BaseModel):
    server_id: str
    engine: str
    ok: bool
    commit_sha: str | None = None
    findings: list[ScanFindingIn] = Field(default_factory=list)
    checks: list[ScanCheckIn] = Field(default_factory=list)


class ScanResultOut(BaseModel):
    server_id: str
    verification: VerificationLevel
    status: VersionStatus
    scan_summary: str
    commit_sha: str | None = None


class ScanQueuedOut(BaseModel):
    server_id: str
    status: str = "queued"


class SandboxStartIn(BaseModel):
    server_id: str
    tool: str
    arguments: dict = Field(default_factory=dict)


class SandboxSessionOut(BaseModel):
    id: str
    status: str
    tool: str | None = None
    result: dict | list | str | None = None
    error: str | None = None
