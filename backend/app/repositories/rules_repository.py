from typing import Any, Dict, List, Optional

from app.core.supabase_client import supabase


def get_active_rules_by_app_id(app_id: str) -> List[Dict[str, Any]]:
    # SDK receives only active rules for the connected application.
    response = (
        supabase
        .table("content_rules")
        .select("word, action, is_active, reason")
        .eq("app_id", app_id)
        .eq("is_active", True)
        .order("word")
        .execute()
    )

    return response.data or []


def get_all_rules_by_app_id(app_id: str) -> List[Dict[str, Any]]:
    # Portal receives all rules so admins can edit active and inactive rules.
    response = (
        supabase
        .table("content_rules")
        .select("id, word, action, is_active, reason")
        .eq("app_id", app_id)
        .order("word")
        .execute()
    )

    return response.data or []


def create_rule_for_app(
    app_id: str,
    word: str,
    action: str,
    is_active: bool,
    reason: Optional[str]
) -> Dict[str, Any]:
    response = (
        supabase
        .table("content_rules")
        .insert({
            "app_id": app_id,
            "word": clean_text_value(word),
            "action": action,
            "is_active": is_active,
            "reason": clean_optional_text_value(reason),
        })
        .execute()
    )

    return get_first_row(response.data)


def update_rule_for_app(
    app_id: str,
    rule_id: str,
    word: str,
    action: str,
    is_active: bool,
    reason: Optional[str]
) -> Optional[Dict[str, Any]]:
    response = (
        supabase
        .table("content_rules")
        .update({
            "word": clean_text_value(word),
            "action": action,
            "is_active": is_active,
            "reason": clean_optional_text_value(reason),
        })
        .eq("id", rule_id)
        .eq("app_id", app_id)
        .execute()
    )

    rows = response.data or []

    if len(rows) == 0:
        return None

    return rows[0]


def delete_rule_for_app(app_id: str, rule_id: str) -> bool:
    response = (
        supabase
        .table("content_rules")
        .delete()
        .eq("id", rule_id)
        .eq("app_id", app_id)
        .execute()
    )

    return bool(response.data)


def clean_text_value(value: str) -> str:
    return str(value or "").strip()


def clean_optional_text_value(value: Optional[str]) -> Optional[str]:
    cleaned_value = str(value or "").strip()

    if not cleaned_value:
        return None

    return cleaned_value


def get_first_row(data: Optional[List[Dict[str, Any]]]) -> Dict[str, Any]:
    rows = data or []

    if len(rows) == 0:
        return {}

    return rows[0]