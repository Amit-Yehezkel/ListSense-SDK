from typing import Optional

from pydantic import BaseModel, Field

from app.models.rules import ContentRuleAction


class PortalAppResponse(BaseModel):
    # App metadata returned to the portal after a valid API key connection.
    id: str = Field(..., min_length=1)
    appName: str = Field(..., min_length=1)
    packageName: str = Field(..., min_length=1)
    apiKey: str = Field(..., min_length=1)
    isActive: bool


class PortalSettingsResponse(BaseModel):
    highAttentionThresholdMs: int = Field(..., gt=0)
    skipThresholdMs: int = Field(..., ge=0)
    minVisiblePercentage: int = Field(..., ge=1, le=100)
    visibilityCheckDelayMs: int = Field(..., ge=50, le=1000)


class PortalSettingsUpdateRequest(BaseModel):
    apiKey: str = Field(..., min_length=1)
    highAttentionThresholdMs: int = Field(..., gt=0)
    skipThresholdMs: int = Field(..., ge=0)
    minVisiblePercentage: int = Field(..., ge=1, le=100)
    visibilityCheckDelayMs: int = Field(..., ge=50, le=1000)


class PortalContentRuleResponse(BaseModel):
    id: str = Field(..., min_length=1)
    word: str = Field(..., min_length=1)
    action: ContentRuleAction
    isActive: bool
    reason: Optional[str] = None


class PortalContentRuleCreateRequest(BaseModel):
    apiKey: str = Field(..., min_length=1)
    word: str = Field(..., min_length=1)
    action: ContentRuleAction
    isActive: bool = True
    reason: Optional[str] = None


class PortalContentRuleUpdateRequest(BaseModel):
    apiKey: str = Field(..., min_length=1)
    word: str = Field(..., min_length=1)
    action: ContentRuleAction
    isActive: bool = True
    reason: Optional[str] = None