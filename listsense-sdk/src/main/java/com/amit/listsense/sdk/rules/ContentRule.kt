package com.amit.listsense.sdk.rules

internal data class ContentRule(
    val word: String,
    val action: ContentRuleAction,
    val isActive: Boolean = true,
    val reason: String? = null
)