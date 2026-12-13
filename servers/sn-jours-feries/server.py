"""sn-jours-feries — jours fériés officiels du Sénégal (MCP)."""

from __future__ import annotations

from datetime import date

from mcp.server.fastmcp import FastMCP

mcp = FastMCP(
    "sn-jours-feries",
    instructions=(
        "Jours fériés civils du Sénégal. Indicatif : confirmer auprès des sources "
        "officielles pour les fêtes mobiles (Tabaski, Korité, Magal…)."
    ),
)

# Fixed civil holidays (month, day) — Islamic movable feasts excluded from fixed list.
FIXED: dict[tuple[int, int], str] = {
    (1, 1): "Jour de l'An",
    (4, 4): "Fête de l'Indépendance",
    (5, 1): "Fête du Travail",
    (8, 15): "Assomption",
    (11, 1): "Toussaint",
    (12, 25): "Noël",
}

# Approximate / illustrative movable notes for 2026 (update yearly; not authoritative).
MOVABLE_2026: dict[date, str] = {
    date(2026, 3, 20): "Korité (indicatif)",
    date(2026, 5, 27): "Tabaski (indicatif)",
    date(2026, 8, 26): "Tamkharit (indicatif)",
    date(2026, 9, 4): "Magal de Touba (indicatif)",
}


def _holidays_for_year(year: int) -> list[dict]:
    items = [
        {
            "date": date(year, m, d).isoformat(),
            "name": name,
            "kind": "fixed",
        }
        for (m, d), name in sorted(FIXED.items())
    ]
    if year == 2026:
        for d, name in sorted(MOVABLE_2026.items()):
            items.append({"date": d.isoformat(), "name": name, "kind": "movable_indicative"})
    items.sort(key=lambda x: x["date"])
    return items


@mcp.tool()
def list_holidays(year: int) -> dict:
    """Liste les jours fériés pour une année civile donnée."""
    return {
        "country": "SN",
        "year": year,
        "holidays": _holidays_for_year(year),
        "disclaimer": "Fêtes musulmanes mobiles : dates indicatives à confirmer.",
    }


@mcp.tool()
def is_holiday(date_str: str) -> dict:
    """Indique si une date YYYY-MM-DD est un jour férié au Sénégal."""
    d = date.fromisoformat(date_str)
    holidays = {h["date"]: h for h in _holidays_for_year(d.year)}
    hit = holidays.get(d.isoformat())
    return {
        "date": d.isoformat(),
        "is_holiday": hit is not None,
        "holiday": hit,
    }


def main() -> None:
    mcp.run()


if __name__ == "__main__":
    main()
