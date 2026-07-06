package com.amit.listsense.sdk.network.models

internal data class RemoteContentRule(
    val word: String,
    val action: String,
    val isActive: Boolean,
    val reason: String?
)