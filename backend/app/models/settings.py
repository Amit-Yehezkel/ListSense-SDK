from pydantic import BaseModel, Field


class SdkSettingsResponse(BaseModel):
    highAttentionThresholdMs: int = Field(..., gt=0)
    skipThresholdMs: int = Field(..., ge=0)
    minVisiblePercentage: int = Field(..., ge=1, le=100)
    visibilityCheckDelayMs: int = Field(..., ge=50, le=1000)