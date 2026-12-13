"""Scan a directory: secrets (gitleaks or builtin) + SAST (semgrep on a SHA)."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import asdict, dataclass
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


@dataclass
class ScanFinding:
    rule: str
    path: str
    line: int
    kind: str = "secret"


@dataclass
class ScanReport:
    engine: str
    findings: list[ScanFinding]
    commit_sha: str | None = None

    @property
    def ok(self) -> bool:
        return not self.findings

    def to_dict(self) -> dict:
        return {
            "engine": self.engine,
            "ok": self.ok,
            "commit_sha": self.commit_sha,
            "findings": [asdict(f) for f in self.findings],
        }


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


def scan_path(path: str | Path, *, commit_sha: str | None = None) -> ScanReport:
    root = Path(path).resolve()
    if not root.is_dir():
        raise FileNotFoundError(root)
    sha = commit_sha or git_commit_sha(root)

    gitleaks = _gitleaks_scan(root)
    secret_engine = "gitleaks" if gitleaks is not None else "builtin"
    secrets = gitleaks if gitleaks is not None else _builtin_scan(root)

    sast = _semgrep_scan(root)
    sast_engine = "semgrep" if sast is not None else "sast-skipped"
    sast_findings = sast or []

    engines = f"{secret_engine}+{sast_engine}"
    return ScanReport(
        engine=engines,
        findings=[*secrets, *sast_findings],
        commit_sha=sha,
    )
