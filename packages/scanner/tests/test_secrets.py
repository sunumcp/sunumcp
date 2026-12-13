from pathlib import Path

from sunumcp_scanner.run import RULES_FILE, _builtin_scan, scan_path


def test_builtin_detects_pem(tmp_path: Path) -> None:
    (tmp_path / "leak.py").write_text("-----BEGIN RSA PRIVATE KEY-----\nxxxx\n")
    findings = _builtin_scan(tmp_path)
    assert any(f.rule == "pem-private-key" and f.kind == "secret" for f in findings)


def test_builtin_clean_python(tmp_path: Path) -> None:
    (tmp_path / "ok.py").write_text("print('hello')\n")
    assert _builtin_scan(tmp_path) == []


def test_scan_path_skips_sast_without_semgrep(tmp_path: Path, monkeypatch) -> None:
    (tmp_path / "ok.py").write_text("print('hello')\n")
    monkeypatch.setattr("sunumcp_scanner.run.shutil.which", lambda _name: None)
    report = scan_path(tmp_path, commit_sha="deadbeef")
    assert report.commit_sha == "deadbeef"
    assert report.engine.endswith("sast-skipped")
    assert report.ok


def test_rules_file_exists() -> None:
    assert RULES_FILE.is_file()
