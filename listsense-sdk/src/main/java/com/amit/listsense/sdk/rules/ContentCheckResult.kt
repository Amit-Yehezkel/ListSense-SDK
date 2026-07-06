package com.amit.listsense.sdk.rules

data class ContentCheckResult(
    val allowed: Boolean,
    val action: ContentRuleAction? = null,
    val matchedWords: List<String> = emptyList(),
    val reason: String? = null
)