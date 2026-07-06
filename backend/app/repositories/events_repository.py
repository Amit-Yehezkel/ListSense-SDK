from typing import Any, Dict, List

from app.core.supabase_client import supabase


ANALYTICS_TABLES = [
    "analytics_rule_stats",
    "analytics_item_stats",
    "analytics_event_timeseries",
    "analytics_event_totals",
    "item_events",
]


def process_events_batch(app_id: str, events: List[Dict[str, Any]]) -> int:
    # Events are inserted and aggregated inside Supabase for consistency and deduplication.
    response = (
        supabase
        .rpc(
            "process_events_batch",
            {
                "p_app_id": app_id,
                "p_events": events,
            }
        )
        .execute()
    )

    return normalize_rpc_int_response(response.data)


def get_total_events_by_app_id(app_id: str) -> int:
    response = (
        supabase
        .table("item_events")
        .select("event_id", count="exact")
        .eq("app_id", app_id)
        .execute()
    )

    return response.count or 0


def get_recent_events_by_app_id(app_id: str, limit: int = 100) -> List[Dict[str, Any]]:
    safe_limit = max(1, min(limit, 500))

    response = (
        supabase
        .table("item_events")
        .select("*")
        .eq("app_id", app_id)
        .order("received_at", desc=True)
        .limit(safe_limit)
        .execute()
    )

    return response.data or []


def clear_events_and_analytics_by_app_id(app_id: str) -> None:
    # Development/admin reset helper. Do not expose this to SDK clients.
    for table_name in ANALYTICS_TABLES:
        supabase.table(table_name).delete().eq("app_id", app_id).execute()


def normalize_rpc_int_response(data: Any) -> int:
    if data is None:
        return 0

    if isinstance(data, int):
        return data

    if isinstance(data, list) and len(data) > 0:
        return int(data[0] or 0)

    return int(data or 0)