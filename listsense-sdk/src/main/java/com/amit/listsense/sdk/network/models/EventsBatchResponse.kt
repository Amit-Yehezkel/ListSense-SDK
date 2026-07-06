package com.amit.listsense.sdk.network.models

internal data class EventsBatchResponse(
    val acceptedEvents: Int,
    val totalStoredEvents: Int,
    val message: String
)