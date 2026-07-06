package com.amit.listsense.sdk.network.models

import com.amit.listsense.sdk.models.ListSenseEvent

internal data class EventsBatchRequest(
    val apiKey: String,
    val events: List<ListSenseEvent>
)