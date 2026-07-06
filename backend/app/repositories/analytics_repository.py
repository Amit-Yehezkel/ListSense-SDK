from typing import Any, Dict

from app.core.supabase_client import supabase


def get_dashboard_analytics_by_app_id(
    app_id: str,
    selected_range: str = "today",
    selected_action: str = "all",
    timezone: str = "Asia/Jerusalem"
) -> Dict[str, Any]:
    response = (
        supabase
        .rpc(
            "get_dashboard_analytics",
            {
                "p_app_id": app_id,
                "p_range": selected_range,
                "p_action": selected_action,
                "p_timezone": timezone,
            }
        )
        .execute()
    )

    return normalize_rpc_response(response.data)


def normalize_rpc_response(data: Any) -> Dict[str, Any]:
    if data is None:
        return {}

    if isinstance(data, dict):
        return data

    if isinstance(data, list) and len(data) > 0 and isinstance(data[0], dict):
        return data[0]

    return {}