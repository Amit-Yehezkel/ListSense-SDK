from typing import Any, Dict, List, Optional

from app.core.supabase_client import supabase


SETTINGS_COLUMNS = (
    "high_attention_threshold_ms, "
    "skip_threshold_ms, "
    "min_visible_percentage, "
    "visibility_check_delay_ms"
)

DEFAULT_SETTINGS = {
    "high_attention_threshold_ms": 5000,
    "skip_threshold_ms": 1000,
    "min_visible_percentage": 50,
    "visibility_check_delay_ms": 150,
}


def get_settings_by_app_id(app_id: str) -> Dict[str, int]:
    response = (
        supabase
        .table("sdk_settings")
        .select(SETTINGS_COLUMNS)
        .eq("app_id", app_id)
        .limit(1)
        .execute()
    )

    settings = get_first_row(response.data)

    if settings is None:
        return DEFAULT_SETTINGS.copy()

    return settings


def update_settings_by_app_id(
    app_id: str,
    high_attention_threshold_ms: int,
    skip_threshold_ms: int,
    min_visible_percentage: int,
    visibility_check_delay_ms: int
) -> Dict[str, Any]:
    settings_data = {
        "high_attention_threshold_ms": high_attention_threshold_ms,
        "skip_threshold_ms": skip_threshold_ms,
        "min_visible_percentage": min_visible_percentage,
        "visibility_check_delay_ms": visibility_check_delay_ms,
    }

    update_response = (
        supabase
        .table("sdk_settings")
        .update(settings_data)
        .eq("app_id", app_id)
        .execute()
    )

    updated_settings = get_first_row(update_response.data)

    if updated_settings is not None:
        return updated_settings

    insert_response = (
        supabase
        .table("sdk_settings")
        .insert({
            "app_id": app_id,
            **settings_data,
        })
        .execute()
    )

    inserted_settings = get_first_row(insert_response.data)

    if inserted_settings is None:
        return {
            "app_id": app_id,
            **settings_data,
        }

    return inserted_settings


def get_first_row(data: Optional[List[Dict[str, Any]]]) -> Optional[Dict[str, Any]]:
    rows = data or []

    if len(rows) == 0:
        return None

    return rows[0]