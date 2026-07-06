from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field


class ListSenseEventType(str, Enum):
    # Event types supported by the SDK-backend analytics contract.
    ITEM_VIEW = "ITEM_VIEW"
    SKIPPED = "SKIPPED"
    HIGH_ATTENTION = "HIGH_ATTENTION"
    ITEM_ACTION = "ITEM_ACTION"
    CONTENT_BLOCKED = "CONTENT_BLOCKED"
    CONTENT_WARNING = "CONTENT_WARNING"
    CONTENT_MARKED = "CONTENT_MARKED"


class ListSenseEventRequest(BaseModel):
    eventId: str = Field(..., min_length=1)
    appPackageName: str = Field(..., min_length=1)
    anonymousUserId: str = Field(..., min_length=1)
    sessionId: str = Field(..., min_length=1)
    listId: str = Field(..., min_length=1)
    itemId: str = Field(..., min_length=1)

    itemType: Optional[str] = None
    position: Optional[int] = Field(default=None, ge=0)

    eventType: ListSenseEventType

    visibleTimeMs: Optional[int] = Field(default=None, ge=0)
    action: Optional[str] = None

    hasText: Optional[bool] = None
    matchedWord: Optional[str] = None
    ruleAction: Optional[str] = None
    reason: Optional[str] = None

    createdAtMs: int = Field(..., ge=0)


class EventsBatchRequest(BaseModel):
    apiKey: str = Field(..., min_length=1)
    events: List[ListSenseEventRequest]


class EventsBatchResponse(BaseModel):
    acceptedEvents: int = Field(..., ge=0)
    totalStoredEvents: int = Field(..., ge=0)
    message: str