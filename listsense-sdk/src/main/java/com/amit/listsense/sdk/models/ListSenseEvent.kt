package com.amit.listsense.sdk.models

import java.util.UUID

internal data class ListSenseEvent(
    // Internal analytics event sent from the SDK to the backend
    val eventId: String = UUID.randomUUID().toString(),
    val appPackageName: String,
    val anonymousUserId: String,
    val sessionId: String,
    val listId: String,
    val itemId: String,
    val itemType: String? = null,
    val position: Int? = null,
    val eventType: ListSenseEventType,
    val visibleTimeMs: Long? = null,
    val action: String? = null,
    val hasText: Boolean? = null,
    val matchedWord: String? = null,
    val ruleAction: String? = null,
    val reason: String? = null,
    val createdAtMs: Long = System.currentTimeMillis()
)