from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field


class ContentRuleAction(str, Enum):
    # Remote filtering actions supported by the Android SDK.
    HIDE = "HIDE"
    WARNING = "WARNING"
    MARK_ONLY = "MARK_ONLY"


class ContentRuleResponse(BaseModel):
    word: str = Field(..., min_length=1)
    action: ContentRuleAction
    isActive: bool
    reason: Optional[str] = None


class ContentRulesResponse(BaseModel):
    rules: List[ContentRuleResponse] = Field(default_factory=list)