import os
from pathlib import Path
from typing import List

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE_PATH = BASE_DIR / ".env"

load_dotenv(ENV_FILE_PATH)


APP_NAME = "ListSense API"
APP_DESCRIPTION = "Backend API for receiving ListSense SDK analytics events."
APP_VERSION = "1.0.0"


DEFAULT_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


def get_required_env(name: str) -> str:
    value = os.getenv(name)

    if not value:
        raise RuntimeError(f"{name} is missing from .env file")

    return value.strip()


def get_optional_env(name: str, default_value: str = "") -> str:
    value = os.getenv(name)

    if value is None:
        return default_value

    return value.strip()


def parse_csv_env(name: str, default_values: List[str]) -> List[str]:
    raw_value = get_optional_env(name)

    if not raw_value:
        return default_values

    values = [
        item.strip()
        for item in raw_value.split(",")
        if item.strip()
    ]

    if not values:
        return default_values

    return values

SUPABASE_URL = get_required_env("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = get_required_env("SUPABASE_SERVICE_ROLE_KEY")

ALLOWED_ORIGINS = parse_csv_env(
    name="ALLOWED_ORIGINS",
    default_values=DEFAULT_ALLOWED_ORIGINS
)