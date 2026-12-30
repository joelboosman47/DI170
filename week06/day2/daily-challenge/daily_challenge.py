# Daily Challenge: REST Countries
# Fetch country data and write 10 random countries to the database.
# Attributes: name, capital, flag, subregion, population.

import json
import os
import random
import urllib.error
import urllib.request

import psycopg2


LIVE_V31_URL = (
    "https://restcountries.com/v3.1/all"
    "?fields=name,capital,flags,flag,subregion,population"
)
LIVE_V5_URL = (
    "https://api.restcountries.com/countries/v5"
    "?limit=100&response_fields=names.common,capitals,flag,subregion,population"
)
# Official REST Countries dataset. Used when the live API is unavailable
# (v3.1 is deprecated and v5 requires an API key).
OFFICIAL_DATASET_URL = (
    "https://raw.githubusercontent.com/restcountries/restcountries/"
    "master/src/main/resources/countriesV3.1.json"
)


def _load_local_env():
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.isfile(env_path):
        return

    with open(env_path, encoding="utf-8") as env_file:
        for raw_line in env_file:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())


_load_local_env()


def get_connection():
    return psycopg2.connect(
        dbname=os.getenv("PGDATABASE", "rest_countries"),
        user=os.getenv("PGUSER", "postgres"),
        password=os.getenv("PGPASSWORD", ""),
        host=os.getenv("PGHOST", "localhost"),
        port=os.getenv("PGPORT", "5432"),
    )


def _get_json(url, headers=None):
    request_headers = {"User-Agent": "DI170-daily-challenge"}
    if headers:
        request_headers.update(headers)

    request = urllib.request.Request(url, headers=request_headers)
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def _normalize_legacy_country(country):
    capitals = country.get("capital") or []
    flags = country.get("flags") or {}
    return {
        "name": (country.get("name") or {}).get("common") or "Unknown",
        "capital": capitals[0] if capitals else None,
        "flag": flags.get("png") or country.get("flag"),
        "subregion": country.get("subregion"),
        "population": country.get("population") or 0,
    }


def _normalize_v5_country(country):
    capitals = country.get("capitals") or []
    capital_name = None
    if capitals:
        first_capital = capitals[0]
        capital_name = (
            first_capital.get("name")
            if isinstance(first_capital, dict)
            else first_capital
        )

    flag = country.get("flag") or {}
    flag_value = flag.get("url_png") or flag.get("emoji") if isinstance(flag, dict) else flag

    return {
        "name": (country.get("names") or {}).get("common") or "Unknown",
        "capital": capital_name,
        "flag": flag_value,
        "subregion": country.get("subregion"),
        "population": country.get("population") or 0,
    }


def _fetch_v5_countries(api_key):
    countries = []
    offset = 0

    while True:
        url = f"{LIVE_V5_URL}&offset={offset}"
        payload = _get_json(url, headers={"Authorization": f"Bearer {api_key}"})
        objects = (payload.get("data") or {}).get("objects") or []
        if not objects:
            break
        countries.extend(_normalize_v5_country(country) for country in objects)
        if len(objects) < 100:
            break
        offset += 100

    return countries


def fetch_countries():
    api_key = os.getenv("RESTCOUNTRIES_API_KEY", "").strip()
    if api_key:
        return _fetch_v5_countries(api_key)

    try:
        payload = _get_json(LIVE_V31_URL)
        if isinstance(payload, list):
            return [_normalize_legacy_country(country) for country in payload]
    except (urllib.error.URLError, json.JSONDecodeError, TimeoutError):
        pass

    payload = _get_json(OFFICIAL_DATASET_URL)
    return [_normalize_legacy_country(country) for country in payload]


def pick_random_countries(countries, count=10):
    if len(countries) < count:
        raise ValueError(f"Need at least {count} countries, got {len(countries)}.")
    return random.sample(countries, count)


def save_countries(countries):
    connection = get_connection()
    cursor = connection.cursor()
    try:
        cursor.execute("TRUNCATE countries RESTART IDENTITY")
        cursor.executemany(
            """
            INSERT INTO countries (name, capital, flag, subregion, population)
            VALUES (%s, %s, %s, %s, %s)
            """,
            [
                (
                    country["name"],
                    country["capital"],
                    country["flag"],
                    country["subregion"],
                    country["population"],
                )
                for country in countries
            ],
        )
        connection.commit()
    except psycopg2.Error:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()


def print_saved_countries():
    connection = get_connection()
    cursor = connection.cursor()
    try:
        cursor.execute(
            """
            SELECT name, capital, flag, subregion, population
            FROM countries
            ORDER BY country_id
            """
        )
        rows = cursor.fetchall()
    finally:
        cursor.close()
        connection.close()

    print(f"\nSaved {len(rows)} countries:\n")
    for name, capital, flag, subregion, population in rows:
        print(f"{name}")
        print(f"  Capital:    {capital or 'N/A'}")
        print(f"  Flag:       {flag or 'N/A'}")
        print(f"  Subregion:  {subregion or 'N/A'}")
        print(f"  Population: {population}")
        print()


def main():
    countries = fetch_countries()
    selected = pick_random_countries(countries, 10)
    save_countries(selected)
    print_saved_countries()


if __name__ == "__main__":
    main()
