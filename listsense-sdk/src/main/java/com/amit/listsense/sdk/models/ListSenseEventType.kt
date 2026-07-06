package com.amit.listsense.sdk.models

internal enum class ListSenseEventType {
    // Analytics event types sent from the SDK to the backend
    ITEM_VIEW,
    SKIPPED,
    HIGH_ATTENTION,
    ITEM_ACTION,
    CONTENT_BLOCKED,
    CONTENT_WARNING,
    CONTENT_MARKED
}