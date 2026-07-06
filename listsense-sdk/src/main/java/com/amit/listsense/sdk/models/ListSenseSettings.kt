package com.amit.listsense.sdk.models

private const val DEFAULT_HIGH_ATTENTION_THRESHOLD_MS = 5_000L
private const val DEFAULT_SKIP_THRESHOLD_MS = 1_000L
private const val DEFAULT_MIN_VISIBLE_PERCENTAGE = 50
private const val DEFAULT_VISIBILITY_CHECK_DELAY_MS = 150L

internal data class ListSenseSettings(
    // Remote measurement settings loaded from the backend, with safe SDK defaults
    val highAttentionThresholdMs: Long = DEFAULT_HIGH_ATTENTION_THRESHOLD_MS,
    val skipThresholdMs: Long = DEFAULT_SKIP_THRESHOLD_MS,
    val minVisiblePercentage: Int = DEFAULT_MIN_VISIBLE_PERCENTAGE,
    val visibilityCheckDelayMs: Long = DEFAULT_VISIBILITY_CHECK_DELAY_MS
)