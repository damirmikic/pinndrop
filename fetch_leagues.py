#!/usr/bin/env python3
"""Fetch league/event IDs and match odds from Pinnacle endpoint."""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://www.pinnacle888.com/sports-service/sv/euro/odds/league"


def build_url(league_code: str) -> str:
    now_ms = str(int(time.time() * 1000))
    params = {
        "sportId": "29",
        "oddsType": "1",
        "version": "0",
        "timeStamp": now_ms,
        "periodNum": "-1",
        "eSportCode": "",
        "locale": "en_US",
        "leagueCode": league_code,
        "isHlE": "true",
        "isLive": "false",
        "eventType": "0",
        "_": now_ms,
        "withCredentials": "true",
    }
    return f"{BASE_URL}?{urllib.parse.urlencode(params)}"


def fetch_league_odds(league_code: str) -> dict:
    request = urllib.request.Request(
        build_url(league_code),
        headers={
            "Accept": "application/json, text/plain, */*",
            "User-Agent": "Mozilla/5.0",
        },
    )

    with urllib.request.urlopen(request, timeout=20) as response:
        payload = response.read().decode("utf-8")

    data = json.loads(payload)
    if not isinstance(data, dict) or "leagues" not in data:
        raise ValueError("Expected an object response with a 'leagues' field from odds endpoint")
    return data


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Fetch leagues, event IDs, and odds from Pinnacle odds endpoint",
    )
    parser.add_argument(
        "--league-code",
        default="uefa-europa-league",
        help="League code used by Pinnacle odds endpoint (default: uefa-europa-league)",
    )
    args = parser.parse_args()

    try:
        odds_payload = fetch_league_odds(args.league_code)
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
        print(f"Failed to fetch league odds: {exc}", file=sys.stderr)
        return 1

    print(json.dumps(odds_payload, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
