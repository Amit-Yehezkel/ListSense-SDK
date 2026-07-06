from typing import Dict, List

from fastapi import APIRouter, HTTPException, Query, status

from app.core.auth import validate_api_key
from app.models.portal import (
    PortalAppResponse,
    PortalContentRuleCreateRequest,
    PortalContentRuleResponse,
    PortalContentRuleUpdateRequest,
    PortalSettingsResponse,
    PortalSettingsUpdateRequest,
)
from app.repositories.rules_repository import (
    create_rule_for_app,
    delete_rule_for_app,
    get_all_rules_by_app_id,
    update_rule_for_app,
)
from app.repositories.settings_repository import (
    get_settings_by_app_id,
    update_settings_by_app_id,
)


router = APIRouter(prefix="/portal", tags=["Portal"])


def settings_to_response(settings: Dict) -> PortalSettingsResponse:
    return PortalSettingsResponse(
        highAttentionThresholdMs=settings["high_attention_threshold_ms"],
        skipThresholdMs=settings["skip_threshold_ms"],
        minVisiblePercentage=settings["min_visible_percentage"],
        visibilityCheckDelayMs=settings["visibility_check_delay_ms"]
    )


def rule_to_response(rule: Dict) -> PortalContentRuleResponse:
    return PortalContentRuleResponse(
        id=rule["id"],
        word=rule["word"],
        action=rule["action"],
        isActive=rule["is_active"],
        reason=rule.get("reason")
    )


def validate_rule_word(word: str) -> str:
    cleaned_word = (word or "").strip()

    if not cleaned_word:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rule word cannot be empty"
        )

    return cleaned_word


@router.get("/app", response_model=PortalAppResponse)
def connect_app(api_key: str = Query(..., alias="apiKey", min_length=1)):
    # The portal connects to a single registered app using its API key
    app = validate_api_key(api_key)

    return PortalAppResponse(
        id=app["id"],
        appName=app["app_name"],
        packageName=app["package_name"],
        apiKey=app["api_key"],
        isActive=app["is_active"]
    )


@router.get("/settings", response_model=PortalSettingsResponse)
def get_portal_settings(
    api_key: str = Query(..., alias="apiKey", min_length=1)
):
    app = validate_api_key(api_key)
    settings = get_settings_by_app_id(app["id"])

    return settings_to_response(settings)


@router.put("/settings", response_model=PortalSettingsResponse)
def update_portal_settings(request: PortalSettingsUpdateRequest):
    app = validate_api_key(request.apiKey)

    if request.highAttentionThresholdMs <= request.skipThresholdMs:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="highAttentionThresholdMs must be greater than skipThresholdMs"
        )

    updated_settings = update_settings_by_app_id(
        app_id=app["id"],
        high_attention_threshold_ms=request.highAttentionThresholdMs,
        skip_threshold_ms=request.skipThresholdMs,
        min_visible_percentage=request.minVisiblePercentage,
        visibility_check_delay_ms=request.visibilityCheckDelayMs
    )

    return settings_to_response(updated_settings)


@router.get(
    "/content-rules",
    response_model=List[PortalContentRuleResponse]
)
def get_portal_content_rules(
    api_key: str = Query(..., alias="apiKey", min_length=1)
):
    app = validate_api_key(api_key)
    rules = get_all_rules_by_app_id(app["id"])

    return [
        rule_to_response(rule)
        for rule in rules
    ]


@router.post(
    "/content-rules",
    response_model=PortalContentRuleResponse,
    status_code=status.HTTP_201_CREATED
)
def create_portal_content_rule(request: PortalContentRuleCreateRequest):
    app = validate_api_key(request.apiKey)
    cleaned_word = validate_rule_word(request.word)

    try:
        created_rule = create_rule_for_app(
            app_id=app["id"],
            word=cleaned_word,
            action=request.action.value,
            is_active=request.isActive,
            reason=request.reason
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create content rule"
        )

    if not created_rule:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create content rule"
        )

    return rule_to_response(created_rule)


@router.put(
    "/content-rules/{rule_id}",
    response_model=PortalContentRuleResponse
)
def update_portal_content_rule(
    rule_id: str,
    request: PortalContentRuleUpdateRequest
):
    app = validate_api_key(request.apiKey)
    cleaned_word = validate_rule_word(request.word)

    updated_rule = update_rule_for_app(
        app_id=app["id"],
        rule_id=rule_id,
        word=cleaned_word,
        action=request.action.value,
        is_active=request.isActive,
        reason=request.reason
    )

    if updated_rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rule not found"
        )

    return rule_to_response(updated_rule)


@router.delete("/content-rules/{rule_id}")
def delete_portal_content_rule(
    rule_id: str,
    api_key: str = Query(..., alias="apiKey", min_length=1)
):
    app = validate_api_key(api_key)

    deleted = delete_rule_for_app(
        app_id=app["id"],
        rule_id=rule_id
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rule not found"
        )

    return {
        "message": "Rule deleted successfully"
    }