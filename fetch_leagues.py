#!/usr/bin/env python3
"""Fetch soccer leagues from Pinnacle endpoint."""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://www.pinnacle888.com/sports-service/sv/euro/leagues"


def build_url() -> str:
    params = {
        "sportId": "29",
        "locale": "en_US",
        "withCredentials": "true",
    }
    return f"{BASE_URL}?{urllib.parse.urlencode(params)}"


def fetch_leagues() -> list[dict]:
    request = urllib.request.Request(
        build_url(),
        headers={
            "Accept": "application/json, text/plain, */*",
            "User-Agent": "Mozilla/5.0",
        },
    )

    with urllib.request.urlopen(request, timeout=20) as response:
        payload = response.read().decode("utf-8")

    data = json.loads(payload)
    if not isinstance(data, list):
        raise ValueError("Expected a list response from leagues endpoint")
    return data


def main() -> int:
    try:
        leagues = fetch_leagues()
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
        print(f"Failed to fetch leagues: {exc}", file=sys.stderr)
        return 1

    print(json.dumps(leagues, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
