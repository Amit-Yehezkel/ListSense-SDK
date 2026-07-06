from typing import Any, Dict, Optional

from app.core.supabase_client import supabase


def get_active_app_by_api_key(api_key: str) -> Optional[Dict[str, Any]]:
    # Finds the active app that owns the provided API key.
    response = (
        supabase
        .table("apps")
        .select("id, app_name, package_name, api_key, is_active")
        .eq("api_key", api_key)
        .eq("is_active", True)
        .limit(1)
        .execute()
    )

    apps = response.data or []

    if len(apps) == 0:
        return None

    return apps[0]