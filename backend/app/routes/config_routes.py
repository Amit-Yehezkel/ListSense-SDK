from fastapi import APIRouter, Query

from app.core.auth import validate_api_key
from app.models.rules import ContentRuleResponse, ContentRulesResponse
from app.models.settings import SdkSettingsResponse
from app.repositories.rules_repository import get_active_rules_by_app_id
from app.repositories.settings_repository import get_settings_by_app_id


router = APIRouter(tags=["SDK Configuration"])


@router.get("/settings", response_model=SdkSettingsResponse)
def get_sdk_settings(api_key: str = Query(..., alias="apiKey", min_length=1)):
    app = validate_api_key(api_key)
    settings = get_settings_by_app_id(app["id"])

    return SdkSettingsResponse(
        highAttentionThresholdMs=settings["high_attention_threshold_ms"],
        skipThresholdMs=settings["skip_threshold_ms"],
        minVisiblePercentage=settings["min_visible_percentage"],
        visibilityCheckDelayMs=settings["visibility_check_delay_ms"]
    )


@router.get("/rules", response_model=ContentRulesResponse)
def get_content_rules(api_key: str = Query(..., alias="apiKey", min_length=1)):
    app = validate_api_key(api_key)
    rules = get_active_rules_by_app_id(app["id"])

    return ContentRulesResponse(
        rules=[
            ContentRuleResponse(
                word=rule["word"],
                action=rule["action"],
                isActive=rule["is_active"],
                reason=rule.get("reason")
            )
            for rule in rules
        ]
    )