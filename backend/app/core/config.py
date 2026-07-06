import os
from pathlib import Path

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE_PATH = BASE_DIR / ".env"

load_dotenv(ENV_FILE_PATH)


APP_NAME = "ListSense API"
APP_DESCRIPTION = "Backend API for receiving ListSense SDK analytics events."
APP_VERSION = "0.1.0"


def get_required_env(name: str) -> str:
    value = os.getenv(name)

    if not value:
        raise RuntimeError(f"{name} is missing from .env file")

    return value


# Supabase credentials are used only by the backend and must never be exposed to the Android SDK or portal
SUPABASE_URL = get_required_env("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = get_required_env("SUPABASE_SERVICE_ROLE_KEY")