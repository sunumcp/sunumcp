from pathlib import Path

from sunumcp_scanner.run import _builtin_scan


def test_builtin_detects_pem(tmp_path: Path) -> None:
    (tmp_path / "leak.py").write_text("-----BEGIN RSA PRIVATE KEY-----\nxxxx\n")
    findings = _builtin_scan(tmp_path)
    assert any(f.rule == "pem-private-key" for f in findings)


def test_builtin_clean_python(tmp_path: Path) -> None:
    (tmp_path / "ok.py").write_text("print('hello')\n")
    assert _builtin_scan(tmp_path) == []
