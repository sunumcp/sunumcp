"""sn-prayer-times — horaires de prière (MWL) pour villes du Sénégal."""

from __future__ import annotations

from datetime import date, datetime
from zoneinfo import ZoneInfo

import httpx
from mcp.server.fastmcp import FastMCP

mcp = FastMCP(
    "sn-prayer-times",
    instructions=(
        "Horaires de prière pour le Sénégal via Aladhan, méthode Muslim World League (3). "
        "Indicatif : confirmer auprès des mosquées locales."
    ),
)

CITIES: dict[str, tuple[float, float]] = {
    "dakar": (14.7167, -17.4677),
    "touba": (14.85, -15.8833),
    "thies": (14.7886, -16.926),
    "saint-louis": (16.0179, -16.4896),
    "kaolack": (14.182, -16.253),
    "ziguinchor": (12.5833, -16.2719),
    "tambacounda": (13.7707, -13.6673),
}

METHOD_MWL = 3
TZ = ZoneInfo("Africa/Dakar")


def _normalize_city(city: str) -> str:
    key = city.strip().lower().replace(" ", "-")
    aliases = {"thiès": "thies", "st-louis": "saint-louis", "saint louis": "saint-louis"}
    return aliases.get(key, key)


@mcp.tool()
def get_prayer_times(city: str, date_str: str | None = None) -> dict:
    """Horaires du jour pour une ville sénégalaise (ex. Dakar, Touba)."""
    key = _normalize_city(city)
    if key not in CITIES:
        return {
            "error": f"Ville inconnue: {city}",
            "supported": sorted(CITIES.keys()),
        }
    lat, lon = CITIES[key]
    day = date.fromisoformat(date_str) if date_str else datetime.now(TZ).date()
    url = f"https://api.aladhan.com/v1/timings/{day.strftime('%d-%m-%Y')}"
    params = {"latitude": lat, "longitude": lon, "method": METHOD_MWL}
    with httpx.Client(timeout=15.0) as client:
        resp = client.get(url, params=params)
        resp.raise_for_status()
        data = resp.json()["data"]
    timings = data["timings"]
    return {
        "city": key,
        "date": day.isoformat(),
        "method": "Muslim World League (3)",
        "timezone": "Africa/Dakar",
        "timings": {
            "Fajr": timings["Fajr"],
            "Dhuhr": timings["Dhuhr"],
            "Asr": timings["Asr"],
            "Maghrib": timings["Maghrib"],
            "Isha": timings["Isha"],
        },
        "disclaimer": "Indicatif — confirmer auprès des mosquées locales.",
    }


@mcp.tool()
def next_prayer(city: str) -> dict:
    """Prochaine prière pour une ville donnée (heure locale Dakar)."""
    payload = get_prayer_times(city)
    if "error" in payload:
        return payload
    now = datetime.now(TZ)
    order = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]
    for name in order:
        hh, mm = payload["timings"][name].split(":")[:2]
        candidate = now.replace(hour=int(hh), minute=int(mm), second=0, microsecond=0)
        if candidate > now:
            return {
                "city": payload["city"],
                "now": now.isoformat(),
                "next": name,
                "time": payload["timings"][name],
                "all": payload["timings"],
            }
    return {
        "city": payload["city"],
        "now": now.isoformat(),
        "next": "Fajr (demain)",
        "time": payload["timings"]["Fajr"],
        "all": payload["timings"],
    }


def main() -> None:
    mcp.run()


if __name__ == "__main__":
    main()
