package com.amit.listsense

import com.amit.listsense.sdk.rules.ContentRuleAction

data class FeedItemUiModel(
    val post: Post,
    val contentAction: ContentRuleAction? = null,
    val matchedWords: List<String> = emptyList()
)