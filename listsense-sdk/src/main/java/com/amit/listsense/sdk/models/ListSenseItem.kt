package com.amit.listsense.sdk.models

data class ListSenseItem(
    val itemId: String,
    val itemType: String? = null,
    val contentText: String? = null,
    val position: Int
)