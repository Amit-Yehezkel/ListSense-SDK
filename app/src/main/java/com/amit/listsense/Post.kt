package com.amit.listsense

data class Post(
    val id: String,
    val itemType: String,
    val imageResId: Int,
    val title: String,
    val caption: String,
    val badge: String,
    val meta: String,
    val contentText: String? = null
)