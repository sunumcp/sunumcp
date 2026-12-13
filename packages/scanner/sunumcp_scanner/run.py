"""Scan a directory: secrets + SAST + deps (Trivy), pinned to a Git SHA."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path

SKIP_DIRS = {
    ".git",
    ".venv",
    "node_modules",
    ".next",
    "__pycache__",
    "dist",
    ".ruff_cache",
    ".pytest_cache",
}

SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("pem-private-key", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("github-token", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}\b")),
    ("github-pat", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b")),
    ("aws-access-key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
]

TEXT_SUFFIXES = {
    ".py",
    ".ts",
    ".tsx",
    ".js",
    ".json",
    ".toml",
    ".yml",
    ".yaml",
    ".md",
    ".env",
    ".txt",
    ".sh",
}

RULES_FILE = Path(__file__).parent / "rules" / "python.yml"
GITLEAKS_CONFIG = Path(__file__).parent / "rules" / "gitleaks.toml"
SKIP_SCAN_DIRS = (".venv", "node_modules", ".git", "__pycache__", ".next")


@dataclass
class ScanFinding:
    rule: str
    path: str
    line: int
    kind: str = "secret"


@dataclass
class ScanCheck:
    id: str
    engine: str
    status: str  # ok | failed | skipped
    finding_count: int = 0


@dataclass
class ScanReport:
    engine: str
    findings: list[ScanFinding]
    commit_sha: str | None = None
    checks: list[ScanCheck] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return all(c.status != "failed" for c in self.checks) if self.checks else not self.findings

    def to_dict(self) -> dict:
        return {
            "engine": self.engine,
            "ok": self.ok,
            "commit_sha": self.commit_sha,
            "findings": [asdict(f) for f in self.findings],
            "checks": [asdict(c) for c in self.checks],
        }


def _make_check(check_id: str, engine: str, findings: list[ScanFinding] | None) -> ScanCheck:
    if findings is None:
        return ScanCheck(id=check_id, engine=engine, status="skipped", finding_count=0)
    n = len(findings)
    return ScanCheck(id=check_id, engine=engine, status="failed" if n else "ok", finding_count=n)


def git_commit_sha(path: Path) -> str | None:
    try:
        out = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=path,
            capture_output=True,
            text=True,
            check=True,
            timeout=10,
        )
        sha = out.stdout.strip()
        return sha or None
    except (OSError, subprocess.CalledProcessError, subprocess.TimeoutExpired):
        return None


def _builtin_scan(root: Path) -> list[ScanFinding]:
    findings: list[ScanFinding] = []
    for file in root.rglob("*"):
        if not file.is_file():
            continue
        if any(part in SKIP_DIRS for part in file.parts):
            continue
        if file.suffix.lower() not in TEXT_SUFFIXES and file.name != ".env":
            continue
        try:
            text = file.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        rel = str(file.relative_to(root))
        for i, line in enumerate(text.splitlines(), start=1):
            for rule, pat in SECRET_PATTERNS:
                if pat.search(line):
                    findings.append(ScanFinding(rule=rule, path=rel, line=i, kind="secret"))
    return findings


def _gitleaks_scan(root: Path) -> list[ScanFinding] | None:
    bin_path = shutil.which("gitleaks")
    if not bin_path:
        return None
    try:
        proc = subprocess.run(
            [
                bin_path,
                "detect",
                "--source",
                str(root),
                "--no-git",
                "-f",
                "json",
                "--no-banner",
                "--exit-code",
                "0",
                *(["-c", str(GITLEAKS_CONFIG)] if GITLEAKS_CONFIG.is_file() else []),
            ],
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    raw = proc.stdout.strip()
    if not raw:
        return []
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None
    if not isinstance(data, list):
        return []
    out: list[ScanFinding] = []
    for item in data:
        if not isinstance(item, dict):
            continue
        out.append(
            ScanFinding(
                rule=str(item.get("RuleID") or item.get("Description") or "gitleaks"),
                path=str(item.get("File") or item.get("Path") or ""),
                line=int(item.get("StartLine") or 0),
                kind="secret",
            )
        )
    return out


def _semgrep_scan(root: Path) -> list[ScanFinding] | None:
    bin_path = shutil.which("semgrep")
    if not bin_path or not RULES_FILE.is_file():
        return None
    try:
        proc = subprocess.run(
            [
                bin_path,
                "scan",
                "--config",
                str(RULES_FILE),
                "--json",
                "--quiet",
                *[flag for d in SKIP_SCAN_DIRS for flag in ("--exclude", d)],
                str(root),
            ],
            capture_output=True,
            text=True,
            timeout=180,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    raw = proc.stdout.strip()
    if not raw:
        return []
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None
    results = data.get("results") if isinstance(data, dict) else None
    if not isinstance(results, list):
        return []
    out: list[ScanFinding] = []
    for item in results:
        if not isinstance(item, dict):
            continue
        start = item.get("start") if isinstance(item.get("start"), dict) else {}
        path = str(item.get("path") or "")
        try:
            rel = str(Path(path).resolve().relative_to(root))
        except ValueError:
            rel = path
        out.append(
            ScanFinding(
                rule=str(item.get("check_id") or "semgrep"),
                path=rel,
                line=int(start.get("line") or 0),
                kind="sast",
            )
        )
    return out


def _trivy_scan(root: Path) -> list[ScanFinding] | None:
    bin_path = shutil.which("trivy")
    if not bin_path:
        return None
    cmd = [
        bin_path,
        "fs",
        "--format",
        "json",
        "--quiet",
        "--scanners",
        "vuln",
        "--severity",
        "HIGH,CRITICAL",
    ]
    for d in SKIP_SCAN_DIRS:
        cmd.extend(["--skip-dirs", d])
    cmd.append(str(root))
    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=180,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    raw = proc.stdout.strip()
    if not raw:
        return []
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None
    results = data.get("Results") if isinstance(data, dict) else None
    if not isinstance(results, list):
        return []
    out: list[ScanFinding] = []
    for block in results:
        if not isinstance(block, dict):
            continue
        target = str(block.get("Target") or "")
        vulns = block.get("Vulnerabilities")
        if not isinstance(vulns, list):
            continue
        for item in vulns:
            if not isinstance(item, dict):
                continue
            out.append(
                ScanFinding(
                    rule=str(item.get("VulnerabilityID") or item.get("Severity") or "trivy"),
                    path=target,
                    line=0,
                    kind="deps",
                )
            )
    return out


def scan_path(path: str | Path, *, commit_sha: str | None = None) -> ScanReport:
    root = Path(path).resolve()
    if not root.is_dir():
        raise FileNotFoundError(root)
    sha = commit_sha or git_commit_sha(root)

    gitleaks = _gitleaks_scan(root)
    secret_engine = "gitleaks" if gitleaks is not None else "builtin"
    secrets = gitleaks if gitleaks is not None else _builtin_scan(root)
    secret_check = _make_check("secrets", secret_engine, secrets)

    sast = _semgrep_scan(root)
    sast_engine = "semgrep" if sast is not None else "sast-skipped"
    sast_check = _make_check("sast", sast_engine, sast)

    deps = _trivy_scan(root)
    deps_engine = "trivy" if deps is not None else "deps-skipped"
    deps_check = _make_check("deps", deps_engine, deps)

    engines = f"{secret_engine}+{sast_engine}+{deps_engine}"
    return ScanReport(
        engine=engines,
        findings=[*secrets, *(sast or []), *(deps or [])],
        commit_sha=sha,
        checks=[secret_check, sast_check, deps_check],
    )
