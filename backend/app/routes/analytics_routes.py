from fastapi import APIRouter, Query

from app.core.auth import validate_api_key
from app.repositories.analytics_repository import get_dashboard_analytics_by_app_id


router = APIRouter(prefix="/analytics", tags=["Analytics"])


VALID_RANGES = {"today", "7d", "30d", "year", "all"}
DEFAULT_TIMEZONE = "Asia/Jerusalem"


@router.get("/dashboard")
def get_analytics_dashboard(
    api_key: str = Query(..., alias="apiKey", min_length=1),
    selected_range: str = Query("today", alias="range"),
    selected_action: str = Query("all", alias="action"),
    timezone: str = Query(DEFAULT_TIMEZONE)
):
    # Loads all dashboard analytics for one app using a single backend endpoint
    app = validate_api_key(api_key)
    app_id = app["id"]

    normalized_range = normalize_range(selected_range)
    normalized_action = normalize_action(selected_action)
    normalized_timezone = normalize_timezone(timezone)

    dashboard_data = get_dashboard_analytics_by_app_id(
        app_id=app_id,
        selected_range=normalized_range,
        selected_action=normalized_action,
        timezone=normalized_timezone
    )

    return {
        "appId": app_id,
        "appName": app["app_name"],
        "packageName": app.get("package_name"),
        "range": normalized_range,
        "selectedAction": normalized_action,
        "timezone": normalized_timezone,
        "data": dashboard_data
    }


def normalize_range(selected_range: str) -> str:
    value = (selected_range or "today").strip().lower()

    if value not in VALID_RANGES:
        return "today"

    return value


def normalize_action(selected_action: str) -> str:
    value = (selected_action or "all").strip().lower()

    if not value:
        return "all"

    return value


def normalize_timezone(timezone: str) -> str:
    value = (timezone or DEFAULT_TIMEZONE).strip()

    if not value:
        return DEFAULT_TIMEZONE

    return value